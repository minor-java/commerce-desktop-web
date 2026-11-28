import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { extraerMensajeError } from '../../../../../shared/utils/http-error.util';
import { ObtenerVentasDiaUseCase } from '../../../application/use-cases/obtener-ventas-dia.use-case';
import { FilaVentasDia, VentasDia } from '../../../domain/ventas-dia.model';

type Orden =
  | 'nombre'
  | 'area'
  | 'cantidadVendida'
  | 'cantidadEnCombos'
  | 'cantidadDevuelta'
  | 'cantidadNeta'
  | 'numeroVentas'
  | 'totalVendido'
  | 'totalDevuelto'
  | 'totalNeto'
  | 'stockActual';

type FiltroTipo = 'TODOS' | 'PRODUCTO' | 'COMBO';

function iso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

function desplazar(fecha: string, dias: number): string {
  const [y, m, d] = fecha.split('-').map(Number);
  return iso(new Date(y, m - 1, d + dias));
}

/** Sin tildes ni mayúsculas, para buscar "cafe" y encontrar "Café". */
function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

@Component({
  selector: 'app-ventas-por-dia',
  imports: [DecimalPipe, DatePipe],
  templateUrl: './ventas-por-dia.component.html',
  styleUrl: './ventas-por-dia.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentasPorDiaComponent implements OnInit {
  private readonly useCase = inject(ObtenerVentasDiaUseCase);

  readonly hoy = signal(iso(new Date()));
  readonly fecha = signal(this.hoy());
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly datos = signal<VentasDia | null>(null);

  readonly busqueda = signal('');
  readonly filtroTipo = signal<FiltroTipo>('TODOS');
  readonly orden = signal<Orden>('totalNeto');
  readonly descendente = signal(true);

  readonly hayCombos = computed(() => (this.datos()?.filas ?? []).some(f => f.tipo === 'COMBO'));
  readonly hayEnCombos = computed(() => (this.datos()?.filas ?? []).some(f => f.cantidadEnCombos > 0));
  readonly hayAreas = computed(() => (this.datos()?.filas ?? []).some(f => !!f.area));

  readonly filas = computed(() => {
    const d = this.datos();
    if (!d) return [];
    const palabras = normalizar(this.busqueda().trim()).split(/\s+/).filter(Boolean);
    const tipo = this.filtroTipo();
    const filtradas = d.filas.filter(f => {
      if (tipo !== 'TODOS' && f.tipo !== tipo) return false;
      if (palabras.length === 0) return true;
      const texto = normalizar(`${this.nombreCompleto(f)} ${f.area ?? ''}`);
      return palabras.every(p => texto.includes(p));
    });
    const campo = this.orden();
    const signo = this.descendente() ? -1 : 1;
    return [...filtradas].sort((a, b) => {
      const va = a[campo];
      const vb = b[campo];
      if (typeof va === 'string' || typeof vb === 'string' || va === null || vb === null) {
        // Nulos (sin área, combos sin stock) siempre al final.
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        return signo * String(va).localeCompare(String(vb), 'es', { sensitivity: 'base' });
      }
      return signo * ((va as number) - (vb as number)) || a.nombre.localeCompare(b.nombre, 'es');
    });
  });

  /** Totales de las filas visibles (con filtro aplicado). */
  readonly totales = computed(() => {
    const t = { vendidas: 0, enCombos: 0, devueltas: 0, netas: 0, vendido: 0, devuelto: 0, neto: 0 };
    for (const f of this.filas()) {
      t.vendidas += f.cantidadVendida;
      t.enCombos += f.cantidadEnCombos;
      t.devueltas += f.cantidadDevuelta;
      t.netas += f.cantidadNeta;
      t.vendido += f.totalVendido;
      t.devuelto += f.totalDevuelto;
      t.neto += f.totalNeto;
    }
    return t;
  });

  ngOnInit(): void {
    void this.consultar();
  }

  cambiarFecha(valor: string): void {
    if (!valor) return;
    this.fecha.set(valor > this.hoy() ? this.hoy() : valor);
    void this.consultar();
  }

  moverDia(dias: number): void {
    this.cambiarFecha(desplazar(this.fecha(), dias));
  }

  irAHoy(): void {
    this.hoy.set(iso(new Date()));
    this.cambiarFecha(this.hoy());
  }

  async consultar(): Promise<void> {
    if (this.cargando()) return;
    // Si la app quedó abierta de un día para otro, "hoy" avanza.
    this.hoy.set(iso(new Date()));
    this.cargando.set(true);
    this.error.set(null);
    try {
      this.datos.set(await this.useCase.execute(this.fecha()));
    } catch (err) {
      this.datos.set(null);
      this.error.set(extraerMensajeError(err, 'No se pudieron consultar las ventas del día'));
    } finally {
      this.cargando.set(false);
    }
  }

  ordenarPor(campo: Orden): void {
    if (this.orden() === campo) {
      this.descendente.update(d => !d);
    } else {
      this.orden.set(campo);
      this.descendente.set(campo !== 'nombre' && campo !== 'area');
    }
  }

  ariaOrden(campo: Orden): 'ascending' | 'descending' | 'none' {
    if (this.orden() !== campo) return 'none';
    return this.descendente() ? 'descending' : 'ascending';
  }

  nombreCompleto(f: FilaVentasDia): string {
    if (f.presentacionValor === null || f.presentacionValor === undefined) return f.nombre;
    return `${f.nombre} ${f.presentacionValor}${f.presentacionUnidad ? ' ' + f.presentacionUnidad : ''}`;
  }

  /** Semáforo del stock frente a lo que salió hoy. */
  estadoStock(f: FilaVentasDia): 'agotado' | 'bajo' | null {
    if (f.stockActual === null || f.stockActual === undefined) return null;
    if (f.stockActual <= 0) return 'agotado';
    if (f.cantidadNeta > 0 && f.stockActual < f.cantidadNeta) return 'bajo';
    return null;
  }

  tituloStock(f: FilaVentasDia): string {
    const e = this.estadoStock(f);
    if (e === 'agotado') return 'Sin stock';
    if (e === 'bajo') return 'Queda menos de lo que se vendió hoy';
    return '';
  }

  /** CSV con separador ";" y BOM para que Excel en español lo abra con tildes y columnas. */
  descargarCsv(): void {
    const d = this.datos();
    if (!d) return;
    const num = (n: number | null) => (n === null || n === undefined ? '' : n.toFixed(2).replace('.', ','));
    const encabezado = ['Tipo', 'Producto', 'Área', 'Vendidas', 'En combos', 'Devueltas', 'Netas', 'Ventas',
      'Total vendido', 'Devuelto', 'Neto'];
    if (d.esHoy) encabezado.push('Stock actual');
    const filas = [
      encabezado,
      ...this.filas().map(f => {
        const fila = [
          f.tipo === 'COMBO' ? 'Combo' : 'Producto', this.nombreCompleto(f), f.area ?? '',
          num(f.cantidadVendida), num(f.cantidadEnCombos), num(f.cantidadDevuelta), num(f.cantidadNeta),
          String(f.numeroVentas), num(f.totalVendido), num(f.totalDevuelto), num(f.totalNeto),
        ];
        if (d.esHoy) fila.push(num(f.stockActual));
        return fila;
      }),
    ];
    const csv = '﻿' + filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `ventas_${d.fecha}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
