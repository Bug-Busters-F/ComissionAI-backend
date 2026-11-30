package com.bugbusters.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Compatibilidade com clientes antigos: orçamento não participa mais do fluxo. */
@SpringBootTest @ActiveProfiles("test") @Transactional
class OrcamentoEnquadramentoIntegrationTest {
    @Autowired WebApplicationContext context;
    MockMvc mvc;
    @BeforeEach void setup() { mvc=MockMvcBuilders.webAppContextSetup(context).build(); }
    @Test void ignoraOrcamentoNaCriacaoENaEdicao() throws Exception {
        String payload="""
          {"titulo":"Sem orçamento","textoOriginal":"Comissão de 5%","dataInicio":"2039-01-01","dataFim":"2039-01-31",
           "orcamento":1,"orcamentoConfirmado":true,"regras":[{"nome":"Regra","taxa":0.05,"tipoOperacao":"DEFINIR_TAXA","valorAjuste":0.05,"completa":true}]}
          """;
        var response=mvc.perform(post("/api/v1/campanhas").contentType(MediaType.APPLICATION_JSON).content(payload))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.orcamento").doesNotExist()).andReturn();
        long id=new ObjectMapper().readTree(response.getResponse().getContentAsString()).path("id").asLong();
        mvc.perform(put("/api/v1/campanhas/"+id).contentType(MediaType.APPLICATION_JSON).content(payload.replace("\"orcamento\":1", "\"orcamento\":9999")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.orcamento").doesNotExist());
        mvc.perform(patch("/api/v1/campanhas/"+id+"/orcamento").contentType(MediaType.APPLICATION_JSON).content("{\"orcamento\":1,\"confirmar\":true}"))
            .andExpect(status().isGone());
    }
    @Test void naoExpoeCalibracaoDeOrcamento() throws Exception {
        mvc.perform(post("/api/v1/simulacoes/00000000-0000-0000-0000-000000000001/calibracoes/aplicar")
            .contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isNotFound());
    }
}
