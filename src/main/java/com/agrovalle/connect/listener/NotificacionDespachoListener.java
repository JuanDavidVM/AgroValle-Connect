package com.agrovalle.connect.listener;

import com.agrovalle.connect.event.DespachoProgramadoEvent;
import com.agrovalle.connect.notificacion.Notificador;
import com.agrovalle.connect.repository.CompradorComercialRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Suscriptor que avisa al comprador de que su orden ya tiene fecha y ruta de despacho.
 *
 * <p>Se ejecuta solo despues de confirmar la transaccion: si la programacion se revierte, el
 * comprador no recibe un aviso falso.
 */
@Component
public class NotificacionDespachoListener {

    private final CompradorComercialRepository compradorRepository;
    private final Notificador notificador;

    public NotificacionDespachoListener(CompradorComercialRepository compradorRepository, Notificador notificador) {
        this.compradorRepository = compradorRepository;
        this.notificador = notificador;
    }

    /**
     * Notifica al comprador la programacion del despacho.
     *
     * @param evento evento de despacho programado
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void notificar(DespachoProgramadoEvent evento) {
        compradorRepository.findById(evento.compradorId())
                .ifPresent(comprador -> notificador.notificar(comprador, mensaje(evento)));
    }

    private String mensaje(DespachoProgramadoEvent evento) {
        return "Tu orden " + evento.numeroOrden() + " sale de " + evento.municipioOrigen() + " el "
                + evento.fechaDespacho() + ". Flete: $" + evento.valorFlete().toPlainString() + " COP.";
    }
}
