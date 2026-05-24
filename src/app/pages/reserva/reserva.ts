import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OperacionesService, type Reserva as ReservaModel } from '../../services/operaciones.service';

@Component({
  selector: 'app-reserva',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reserva.html',
  styleUrl: './reserva.css',
})
export class Reserva {
  nombre: string = '';
  telefono: string = '';
  fecha: string = '';
  hora: string = '';
  personas: number | null = 2;
  notas: string = '';

  resumenReserva: string = '';
  reservaError: string = '';
  reservaGuardada: boolean = false;

  constructor(private operacionesService: OperacionesService) {}

  get formularioValido(): boolean {
    return (
      this.nombre.trim().length > 0 &&
      this.telefono.trim().length > 0 &&
      this.fecha.trim().length > 0 &&
      this.hora.trim().length > 0 &&
      Number(this.personas) > 0
    );
  }

  generarResumen() {
    this.resumenReserva =
      `Nombre: ${this.nombre}\n` +
      `Teléfono: ${this.telefono}\n` +
      `Fecha: ${this.fecha}\n` +
      `Hora: ${this.hora}\n` +
      `Personas: ${this.personas}\n` +
      `Notas: ${this.notas || 'Sin notas'}`;
  }

  registrarReserva() {
    if (!this.formularioValido) {
      return;
    }

    this.reservaError = '';
    this.reservaGuardada = false;

    const payload: Omit<ReservaModel, 'id'> = {
      nombre: this.nombre,
      hora: this.hora,
      personas: Number(this.personas),
      confirmada: false,
    };

    this.operacionesService.createReserva(payload).subscribe({
      next: () => {
        this.reservaGuardada = true;
        this.nombre = '';
        this.telefono = '';
        this.fecha = '';
        this.hora = '';
        this.personas = 2;
        this.notas = '';
      },
      error: () => {
        this.reservaError = 'No se pudo registrar la reserva. Intenta nuevamente.';
      }
    });
  }
}
