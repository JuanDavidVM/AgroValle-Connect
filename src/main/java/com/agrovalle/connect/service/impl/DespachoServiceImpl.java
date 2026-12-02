package com.agrovalle.connect.service.impl;

import com.agrovalle.connect.dto.DespachoRequest;
import com.agrovalle.connect.dto.DespachoResponse;
import com.agrovalle.connect.dto.FleteResponse;
import com.agrovalle.connect.event.DespachoProgramadoEvent;
import com.agrovalle.connect.exception.ConflictoException;
import com.agrovalle.connect.exception.RecursoNoEncontradoException;
import com.agrovalle.connect.exception.SolicitudInvalidaException;
import com.agrovalle.connect.flete.CalculadoraFlete;
import com.agrovalle.connect.flete.FleteCotizado;
import com.agrovalle.connect.model.Agricultor;
import com.agrovalle.connect.model.DetalleOrden;
import com.agrovalle.connect.model.Despacho;
import com.agrovalle.connect.model.EstadoDespacho;
import com.agrovalle.connect.model.EstadoOrden;
import com.agrovalle.connect.model.Municipio;
import com.agrovalle.connect.model.Orden;
import com.agrovalle.connect.repository.DespachoRepository;
import com.agrovalle.connect.repository.OrdenRepository;
import com.agrovalle.connect.service.AgricultorService;
import com.agrovalle.connect.service.CatalogoService;
import com.agrovalle.connect.service.DespachoService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DespachoServiceImpl implements DespachoService {

    /** El servidor corre en UTC; "hoy" para el agricultor es la fecha de Colombia. */
    static final ZoneId ZONA_COLOMBIA = ZoneId.of("America/Bogota");

    /** Limite de cotizacion: 30 toneladas, la capacidad de un tractocamion. */
    static final BigDecimal PESO_MAXIMO_KG = new BigDecimal("30000");

    private final OrdenRepository ordenRepository;
    private final DespachoRepository despachoRepository;
    private final AgricultorService agricultorService;
    private final CatalogoService catalogoService;
    private final CalculadoraFlete calculadoraFlete;
    private final ApplicationEventPublisher eventPublisher;

    /**
     * Crea el servicio con sus dependencias.
     *
     * @param ordenRepository    repositorio de ordenes
     * @param despachoRepository repositorio de despachos
     * @param agricultorService  caso de uso para resolver al agricultor autenticado
     * @param catalogoService    catalogo de municipios
     * @param calculadoraFlete   contexto del patron Strategy de fletes
     * @param eventPublisher     publicador de eventos de dominio (Observer)
     */
    public DespachoServiceImpl(OrdenRepository ordenRepository, DespachoRepository despachoRepository,
                               AgricultorService agricultorService, CatalogoService catalogoService,
                               CalculadoraFlete calculadoraFlete, ApplicationEventPublisher eventPublisher) {
        this.ordenRepository = ordenRepository;
        this.despachoRepository = despachoRepository;
        this.agricultorService = agricultorService;
        this.catalogoService = catalogoService;
        this.calculadoraFlete = calculadoraFlete;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public DespachoResponse programar(String correoAgricultor, DespachoRequest request) {
        Agricultor agricultor = agricultorService.obtenerPorCorreo(correoAgricultor);
        Orden orden = ordenRepository.findByNumeroOrden(request.numeroOrden())
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe una orden con el numero " + request.numeroOrden()));

        if (!orden.getAgricultor().getId().equals(agricultor.getId())) {
            throw new AccessDeniedException("La orden pertenece a otro agricultor");
        }
        if (orden.getEstado() != EstadoOrden.ALISTADA || despachoRepository.existsByOrdenId(orden.getId())) {
            throw new ConflictoException("La orden " + orden.getNumeroOrden() + " debe estar ALISTADA y sin "
                    + "despacho programado; su estado es " + orden.getEstado());
        }
        if (request.fechaDespacho().isBefore(LocalDate.now(ZONA_COLOMBIA))) {
            throw new SolicitudInvalidaException("La fecha de despacho debe ser hoy o posterior");
        }

        Municipio origen = catalogoService.obtenerMunicipio(request.municipioOrigen());
        BigDecimal pesoKg = orden.getDetalles().stream()
                .map(DetalleOrden::getCantidad)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        FleteCotizado flete = calculadoraFlete.cotizar(origen.getNombre(), pesoKg);

        Despacho despacho = new Despacho();
        despacho.setOrden(orden);
        despacho.setFechaDespacho(request.fechaDespacho());
        despacho.setDireccionDestino(request.direccionDestino().trim());
        despacho.setMunicipioOrigen(origen);
        despacho.setEstado(EstadoDespacho.PROGRAMADO);
        despacho.setPesoKg(pesoKg);
        despacho.setZonaFlete(flete.zona());
        despacho.setEstrategiaFlete(flete.estrategia());
        despacho.setValorFlete(flete.valorCop());
        orden.setEstado(EstadoOrden.EN_DESPACHO);
        Despacho guardado = despachoRepository.save(despacho);

        eventPublisher.publishEvent(new DespachoProgramadoEvent(guardado.getId(), orden.getNumeroOrden(),
                orden.getComprador().getId(), origen.getNombre(), guardado.getFechaDespacho(),
                guardado.getValorFlete(), LocalDateTime.now()));
        return DespachoResponse.desde(guardado);
    }

    @Override
    public FleteResponse cotizar(String municipioOrigen, BigDecimal pesoKg) {
        if (pesoKg == null || pesoKg.signum() <= 0 || pesoKg.compareTo(PESO_MAXIMO_KG) > 0) {
            throw new SolicitudInvalidaException("El peso debe ser mayor que 0 y no superar "
                    + PESO_MAXIMO_KG.toPlainString() + " kg");
        }
        Municipio origen = catalogoService.obtenerMunicipio(municipioOrigen);
        return FleteResponse.desde(calculadoraFlete.cotizar(origen.getNombre(), pesoKg));
    }
}
