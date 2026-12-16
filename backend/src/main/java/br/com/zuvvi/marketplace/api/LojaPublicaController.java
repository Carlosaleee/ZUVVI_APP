package br.com.zuvvi.marketplace.api;

import br.com.zuvvi.marketplace.service.AnuncioService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/lojas")
public class LojaPublicaController {

    private final AnuncioService anuncioService;

    public LojaPublicaController(AnuncioService anuncioService) {
        this.anuncioService = anuncioService;
    }

    @GetMapping
    public List<AnuncioService.LojaPublicaDto> listar() {
        return anuncioService.listarLojasPublicas();
    }
}
