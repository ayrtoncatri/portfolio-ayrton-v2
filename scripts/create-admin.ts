/**
 * Crea (o actualiza) el usuario administrador del panel.
 *
 *   pnpm admin:create              crea el usuario si no existe
 *   pnpm admin:create -- --reset   ademas reescribe la contrasena si ya existe
 *
 * Lee SIEMPRE de variables de entorno. Ninguna credencial esta hardcodeada ni
 * se pasa por la linea de comandos, donde quedaria en el historial del shell.
 *
 *   SEED_ADMIN_EMAIL      correo de acceso            [obligatoria]
 *   SEED_ADMIN_PASSWORD   contrasena inicial          [obligatoria]
 *   SEED_ADMIN_NAME       nombre visible              [opcional]
 */

import { hashPassword } from '@/lib/auth/password';
import { crearAdminSchema } from '@/lib/schemas/admin-user';
import { cargarEnv, crearCliente } from '../prisma/seed/client';

cargarEnv();

const prisma = crearCliente();

async function main(): Promise<void> {
  const reset = process.argv.includes('--reset');

  const parseado = crearAdminSchema.safeParse({
    email: process.env.SEED_ADMIN_EMAIL ?? '',
    name: process.env.SEED_ADMIN_NAME ?? 'Ayrton Catri',
    password: process.env.SEED_ADMIN_PASSWORD ?? '',
  });

  if (!parseado.success) {
    const detalle = parseado.error.issues
      .map((issue) => `  · ${issue.path.join('.') || 'campo'}: ${issue.message}`)
      .join('\n');

    throw new Error(
      'Las variables SEED_ADMIN_* no son validas:\n' +
        `${detalle}\n\n` +
        'Definelas en .env (ver .env.example) antes de ejecutar este script.'
    );
  }

  const datos = parseado.data;

  const existente = await prisma.adminUser.findUnique({
    where: { email: datos.email },
    select: { id: true, isActive: true },
  });

  if (!existente) {
    await prisma.adminUser.create({
      data: {
        email: datos.email,
        name: datos.name,
        passwordHash: await hashPassword(datos.password),
        role: 'OWNER',
      },
    });

    console.log(`✔ Administrador creado: ${datos.email}`);
    console.log('  Inicia sesion en /admin/login y cambia la contrasena.');
    return;
  }

  if (!reset) {
    console.log(`ℹ El administrador ${datos.email} ya existe. No se toco nada.`);
    console.log('  Si quieres reescribir su contrasena:  pnpm admin:create -- --reset');
    return;
  }

  await prisma.adminUser.update({
    where: { id: existente.id },
    data: {
      name: datos.name,
      passwordHash: await hashPassword(datos.password),
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null,
    },
  });

  console.log(`✔ Contrasena de ${datos.email} reescrita y cuenta desbloqueada.`);
}

main()
  .catch((error: unknown) => {
    console.error('\n✖ No se pudo crear el administrador.');
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
