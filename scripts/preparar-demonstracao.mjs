// Demonstração local: não remove bases nem campanhas existentes.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const base = process.env.DEMO_API_URL || 'http://localhost:8080/api/v1'
if (!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw Error('Este roteiro destina-se somente ao ambiente local.')
if (!process.env.DEMO_PASSWORD) throw Error('Defina DEMO_PASSWORD com a senha do administrador local.')
let token
async function api(route, options = {}) {
 const headers = { ...(token ? {Authorization:`Bearer ${token}`} : {}), ...options.headers }
 if (options.body && !(options.body instanceof FormData)) { headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(options.body) }
 const response = await fetch(base + route, {...options, headers, signal:AbortSignal.timeout(300000)})
 const text = await response.text(); let data
 try { data = text ? JSON.parse(text) : null } catch { data = text }
 if (!response.ok) throw Error(`${route}: ${response.status} ${JSON.stringify(data)}`)
 return data
}
async function waitReport(id) {
 for (let n=0;n<180;n++) {
  const report = await api(`/imports/${id}`)
  if (report.status === 'CONCLUIDO') return report
  if (report.status === 'FALHOU') throw Error(JSON.stringify(report))
  await new Promise(resolve => setTimeout(resolve,500))
 }
 throw Error(`Importação ${id} ainda sem confirmação. Consulte o histórico antes de repetir.`)
}
async function imports() {
 const items=[];let page=0,total=1
 do { const response=await api(`/imports?page=${page}&size=100`); items.push(...response.content);total=response.totalPages;page++ } while(page<total)
 return items
}
async function upload(file,type,competence) {
 const found = (await imports()).find(item=>item.nomeArquivo===file && item.tipoBase===type && (!competence || item.competencia===competence) && item.status==='CONCLUIDO' && !item.excluidoEm)
 if(found) return found.reportId
 const form=new FormData();form.set('file',new Blob([await fs.readFile(path.join(root,'demo/bases',file))]),file);form.set('importType',type)
 if(competence)form.set('competencia',competence)
 const received=await api('/imports/upload',{method:'POST',body:form})
 const report=await waitReport(received.reportId)
 if (report.rejeicaoIntegral || report.inconsistencias?.length) throw Error(`Corrija o relatório ${report.reportId}: ${JSON.stringify(report)}`)
 console.log(`Base pronta: ${file}`)
 return report.reportId
}
try {
 const login=await api('/auth/login',{method:'POST',body:{email:process.env.DEMO_EMAIL||'admin@comissai.local',senha:process.env.DEMO_PASSWORD}});token=login.token
 const rh=await upload('DEMO_RH_OUT_NOV_2026.xlsx','HR')
 await upload('DEMO_VENDAS_OUT_2026.xlsx','SALES','2026-10')
 const sales=await upload('DEMO_VENDAS_NOV_2026.xlsx','SALES','2026-11')
 await upload('DEMO_COMISSOES_OUT_2026.xlsx','COMISSIONS','2026-10')
 const commissions=await upload('DEMO_COMISSOES_NOV_2026.xlsx','COMISSIONS','2026-11')
 const title='Demonstração — Comissão VERMELHO 2026'
 const all=await api('/campanhas');let campaign=all.find(item=>item.titulo===title)
 if(!campaign) campaign=await api('/campanhas',{method:'POST',body:{titulo:title,textoOriginal:'De 01/11/2026 a 30/11/2026, as vendas da marca VERMELHO, código 40, na loja 99016, para o cargo VENDEDOR LOJA, código 100, recebem 5% de comissão, sem limites por valor.',dataInicio:'2026-11-01',dataFim:'2026-11-30',estado:'DRAFT',regras:[{blocoId:'demo-vermelho',nome:'Comissão de 5% — demonstração',trechoOrigem:'Vendas VERMELHO na loja 99016 recebem 5%.',codMarca:40,descrMarca:'VERMELHO',codLoja:99016,codCargo:100,descriCargo:'VENDEDOR LOJA',taxa:0.05,tipoOperacao:'DEFINIR_TAXA',valorAjuste:0.05,explicacao:'Aplica comissão de 5% às vendas da marca VERMELHO na loja 99016 para o cargo VENDEDOR LOJA, de 01/11/2026 a 30/11/2026.',completa:true,pendencias:[],rastreabilidade:{artefatosAtualizados:true,publicoTodasVendas:false,camposManuais:['codMarca','codLoja','codCargo','taxaPercentual'],pendencias:[],pendenciasCampanha:[]}}]}})
 const id=campaign.id
 const attachments=await api(`/campanhas/${id}/anexos-base`)
 for (const reportId of [rh,sales,commissions]) if(!attachments.some(item=>item.reportId===reportId)) await api(`/campanhas/${id}/anexos-base`,{method:'POST',body:{reportId}})
 let sim
 if(!campaign.versaoVigente) {
  sim=await api(`/campanhas/${id}/simulacao-python`,{method:'POST',body:{competencia:'2026-10',limite:10,pagina:0,solicitacaoId:randomUUID()}})
  if(Number(sim.cenario100.comissaoProjetada)!==5000)throw Error('Projeção inesperada: '+JSON.stringify(sim.cenario100))
  await api(`/simulacoes/${sim.id}/aceite`,{method:'POST',body:{campanhaId:id,motivo:'Demonstração conferida com dados sintéticos.'}})
  await api(`/campanhas/${id}/encaminhar-gerente`,{method:'POST',body:{simulacaoId:sim.id,versaoEsperada:campaign.versaoProposta}})
  campaign=await api(`/campanhas/${id}/ativar`,{method:'POST',body:{}})
 } else if(campaign.simulacaoAceitaId)sim=await api(`/simulacoes/${campaign.simulacaoAceitaId}`)
 const history=await api(`/campanhas/${id}/apuracoes`)
 let apuration=history.find(item=>item.competencia==='2026-11' && item.versaoCampanhaNumero===campaign.versaoVigente)
 if(apuration)apuration=await api(`/campanhas/${id}/apuracoes/${apuration.apuracaoId}`)
 else apuration=await api(`/campanhas/${id}/calcular-definitivo?versaoNumero=${campaign.versaoVigente}`,{method:'POST',body:{competencia:'2026-11',dataInicio:'2026-11-01',dataFim:'2026-11-30',forcarRecalculo:false,observacoes:'Dados sintéticos de demonstração.'}})
 if(apuration.totalImpedimentos!==0 || apuration.totalCalculados!==4 || Number(apuration.valorTotalComissao)!==5000)throw Error('Apuração inesperada: '+JSON.stringify(apuration))
 // Reprocessamento intencional apenas desta competência de demonstração.
 let execution=await api('/execucoes/calculo',{method:'POST',headers:{'Idempotency-Key':'demo-novembro-2026-v3'},body:{competencia:'2026-11',recalcular:true}})
 for(let n=0;n<180 && !['CONCLUIDA','FALHOU'].includes(execution.status);n++){await new Promise(resolve=>setTimeout(resolve,500));execution=await api(`/execucoes/calculo/${execution.id}`)}
 if(execution.status==='CONCLUIDA' && Number(execution.comissaoTotalApurada)!==5400)throw Error('Total da competência inesperado: '+JSON.stringify(execution))
 if(execution.status!=='CONCLUIDA')throw Error('Cálculo da competência não confirmado: '+JSON.stringify(execution))
 const evidence={campanhaId:id,titulo:title,estado:campaign.estado,versao:campaign.versaoVigente,competenciaSimulacao:'2026-10',simulacaoId:sim?.id,comissaoSimulada:sim?.cenario100?.comissaoProjetada,competenciaApuracao:'2026-11',apuracaoId:apuration.apuracaoId,vendasApuradas:apuration.totalCalculados,vendasCampanha:apuration.valorTotalVendas,comissaoCampanha:apuration.valorTotalComissao,impedimentos:apuration.totalImpedimentos,execucaoCompetencia:execution}
 await fs.writeFile(path.join(root,'demo/resultado-local.json'),JSON.stringify(evidence,null,2)+'\n')
 console.log(JSON.stringify(evidence,null,2))
} finally { if(token)try{await api('/auth/logout',{method:'POST'})}catch{} }
