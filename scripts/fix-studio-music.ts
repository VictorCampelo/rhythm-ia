// Script para atualizar música do Studio com notas vazias
// Execute este script uma vez para corrigir a música "teste2"

import { connectToDatabase } from '@/lib/database/connection';

async function fixStudioMusic() {
  const { db } = await connectToDatabase();
  const musicCollection = db.collection('music');

  const songId = 'music_1770843683886_9l759cg8v';

  // Buscar a música
  const music = await musicCollection.findOne({ songId });

  if (!music) {
    console.error('❌ Música não encontrada');
    return;
  }

  console.log('📝 Música encontrada:', music.title);

  // Tentar carregar os dados do JSON
  const difficulties = ['easy', 'medium', 'hard'];
  const notesData: any = { easy: [], medium: [], hard: [] };

  for (const diff of difficulties) {
    try {
      const jsonUrl = `https://data.rhyffy.com/musics/${songId}-${diff}.json`;
      console.log(`🔍 Tentando carregar: ${jsonUrl}`);

      const response = await fetch(jsonUrl);
      if (response.ok) {
        const jsonData = await response.json();
        const points = jsonData.mobile || jsonData.desktop || jsonData;
        notesData[diff] = Array.isArray(points) ? points : [];
        console.log(`✅ ${diff}: ${notesData[diff].length} notas carregadas`);
      } else {
        console.log(`⚠️  ${diff}: JSON não encontrado (${response.status})`);
      }
    } catch (error) {
      console.error(`❌ Erro ao carregar ${diff}:`, error);
    }
  }

  // Atualizar no banco
  const result = await musicCollection.updateOne(
    { songId },
    { $set: { notes: notesData } }
  );

  console.log('✅ Música atualizada:', result.modifiedCount, 'documento(s)');
  console.log('📊 Notas salvas:', {
    easy: notesData.easy.length,
    medium: notesData.medium.length,
    hard: notesData.hard.length,
  });
}

fixStudioMusic().catch(console.error);
