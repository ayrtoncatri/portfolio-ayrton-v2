import type { Metadata } from 'next';
import { SkillsManager } from '@/components/admin/forms/skills-manager';
import { getSkillsParaPanel } from '@/server/queries/skills';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skills',
  robots: { index: false, follow: false },
};

export default async function AdminSkillsPage() {
  const categorias = await getSkillsParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Skills</h1>
        <p className="text-sm text-parchment/60">
          Categorias y habilidades. Ambas listas son ordenables y el orden de las
          habilidades es propio de cada categoria.
        </p>
      </header>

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
    </div>
  );
}
