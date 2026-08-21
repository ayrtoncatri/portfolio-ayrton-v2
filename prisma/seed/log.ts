/**
 * Log del seed (docs/data-model.md §9.1, principio 5).
 *
 * Tres canales, a proposito distintos:
 *  - `paso`     : traza de ejecucion.
 *  - `conteo`   : cuantas filas quedaron por entidad. Es lo que `qa-tester`
 *                 contrasta contra `content-source/`.
 *  - `pendiente`: TODO hueco sembrado con un valor por defecto y TODA decision
 *                 marcada como provisional. Nada se aplica en silencio.
 */

export type Severidad = 'PROVISIONAL' | 'HUECO' | 'DECISION' | 'SUPUESTO';

type Pendiente = {
  severidad: Severidad;
  seccion: string;
  detalle: string;
  referencia: string;
};

export class LogDelSeed {
  private readonly pendientes: Pendiente[] = [];
  private readonly conteos = new Map<string, number>();
  private readonly inicio = Date.now();

  paso(mensaje: string): void {
    console.log(`  · ${mensaje}`);
  }

  seccion(titulo: string): void {
    console.log(`\n▸ ${titulo}`);
  }

  conteo(entidad: string, cantidad: number): void {
    this.conteos.set(entidad, cantidad);
  }

  registrar(
    severidad: Severidad,
    seccion: string,
    detalle: string,
    referencia: string
  ): void {
    this.pendientes.push({ severidad, seccion, detalle, referencia });
    console.log(`  [${severidad}] ${seccion}: ${detalle} (${referencia})`);
  }

  /** Aviso de algo que no salio como se esperaba pero no aborta el seed. */
  advertencia(mensaje: string): void {
    console.warn(`  [AVISO] ${mensaje}`);
  }

  resumen(): void {
    console.log('\n──────────────────────────────────────────────');
    console.log('Conteo por entidad');
    console.log('──────────────────────────────────────────────');

    const ancho = Math.max(...[...this.conteos.keys()].map((clave) => clave.length), 10);

    for (const [entidad, cantidad] of this.conteos) {
      console.log(`  ${entidad.padEnd(ancho)}  ${String(cantidad).padStart(4)}`);
    }

    console.log('\n──────────────────────────────────────────────');
    console.log(`Huecos, decisiones y provisionales (${this.pendientes.length})`);
    console.log('──────────────────────────────────────────────');

    if (this.pendientes.length === 0) {
      console.log('  (ninguno)');
    } else {
      const porSeveridad: Severidad[] = ['PROVISIONAL', 'HUECO', 'DECISION', 'SUPUESTO'];

      for (const severidad of porSeveridad) {
        const grupo = this.pendientes.filter((item) => item.severidad === severidad);
        if (grupo.length === 0) continue;

        console.log(`\n  ${severidad} (${grupo.length})`);
        for (const item of grupo) {
          console.log(`    - [${item.referencia}] ${item.seccion}: ${item.detalle}`);
        }
      }
    }

    const segundos = ((Date.now() - this.inicio) / 1000).toFixed(1);
    console.log(`\n✔ Seed completado en ${segundos}s.\n`);
  }
}
