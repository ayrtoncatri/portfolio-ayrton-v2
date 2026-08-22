import type { Metadata } from 'next';
import { SkillsManager } from '@/components/admin/forms/skills-manager';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getSkillsParaPanel } from '@/server/queries/skills';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skills',
  robots: { index: false, follow: false },
};

export default async function AdminSkillsPage() {
  const categorias = await getSkillsParaPanel();

  return (
    <ContenedorDePagina ancho="lista">
      <CabeceraDePagina
        titulo="Skills"
        descripcion="Categorías y habilidades. Ambas listas son ordenables, y el orden de las habilidades es propio de cada categoría."
      />

      <SkillsManager
        categorias={categorias.map((categoria) => ({
          id: categoria.id,
          name: categoria.name,
          slug: categoria.slug,
          description: categoria.description,
          iconKey: categoria.iconKey,
          isPublished: categoria.isPublished,
          skills: categoria.skills.map((skill) => ({
            id: skill.id,
            name: skill.name,
            level: skill.level,
            iconKey: skill.iconKey,
            isPublished: skill.isPublished,
          })),
        }))}
      />
    </ContenedorDePagina>
  );
}
