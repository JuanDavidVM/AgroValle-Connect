package com.agrovalle.connect.listener;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.agrovalle.connect.event.DespachoProgramadoEvent;
import com.agrovalle.connect.model.CompradorComercial;
import com.agrovalle.connect.notificacion.Notificador;
import com.agrovalle.connect.repository.CompradorComercialRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class NotificacionDespachoListenerTest {

    @Mock
    private CompradorComercialRepository compradorRepository;
    @Mock
    private Notificador notificador;
    @InjectMocks
    private NotificacionDespachoListener listener;

    private DespachoProgramadoEvent evento() {
        return new DespachoProgramadoEvent(5L, "AV-20261201-ABCD1234", 3L, "Dagua",
                LocalDate.of(2026, 12, 3), new BigDecimal("270000.00"), LocalDateTime.of(2026, 12, 1, 18, 0));
    }

    @Test
    void notificar_compradorExistente_leAvisaFechaOrigenYFlete() {
        CompradorComercial comprador = new CompradorComercial();
        when(compradorRepository.findById(3L)).thenReturn(Optional.of(comprador));

        listener.notificar(evento());

        ArgumentCaptor<String> mensaje = ArgumentCaptor.forClass(String.class);
        verify(notificador).notificar(eq(comprador), mensaje.capture());
        assertTrue(mensaje.getValue().contains("AV-20261201-ABCD1234"));
        assertTrue(mensaje.getValue().contains("Dagua"));
        assertTrue(mensaje.getValue().contains("2026-12-03"));
        assertTrue(mensaje.getValue().contains("270000.00"));
    }

    @Test
    void notificar_compradorInexistente_noEnviaNada() {
        when(compradorRepository.findById(3L)).thenReturn(Optional.empty());

        listener.notificar(evento());

        verify(notificador, never()).notificar(any(), anyString());
    }
}
