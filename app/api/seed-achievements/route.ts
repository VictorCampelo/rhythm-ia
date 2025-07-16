import { NextRequest, NextResponse } from "next/server"
import { getAchievementsCollection, getPremiumFeaturesCollection } from "@/lib/database/collections"

export async function POST(request: NextRequest) {
  try {
    const achievementsCollection = await getAchievementsCollection()
    const premiumFeaturesCollection = await getPremiumFeaturesCollection()

    const achievements = [
      {
        id: "first_game",
        name: "Primeira Jogada",
        description: "Complete sua primeira partida",
        icon: "🎮",
        category: "games" as const,
        rarity: "common" as const,
        pointsReward: 50,
        requirements: {
          type: "games_played" as const,
          value: 1
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "score_10k",
        name: "Pontuador",
        description: "Alcance 10.000 pontos em uma partida",
        icon: "⭐",
        category: "score" as const,
        rarity: "common" as const,
        pointsReward: 100,
        requirements: {
          type: "score" as const,
          value: 10000
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "score_50k",
        name: "Mestre Pontuador",
        description: "Alcance 50.000 pontos em uma partida",
        icon: "🌟",
        category: "score" as const,
        rarity: "rare" as const,
        pointsReward: 250,
        requirements: {
          type: "score" as const,
          value: 50000
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "score_100k",
        name: "Lendário",
        description: "Alcance 100.000 pontos em uma partida",
        icon: "👑",
        category: "score" as const,
        rarity: "legendary" as const,
        pointsReward: 500,
        requirements: {
          type: "score" as const,
          value: 100000
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "accuracy_90",
        name: "Preciso",
        description: "Alcance 90% de precisão",
        icon: "🎯",
        category: "accuracy" as const,
        rarity: "common" as const,
        pointsReward: 100,
        requirements: {
          type: "accuracy" as const,
          value: 90
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "accuracy_100",
        name: "Perfeito",
        description: "Alcance 100% de precisão",
        icon: "💎",
        category: "accuracy" as const,
        rarity: "epic" as const,
        pointsReward: 300,
        requirements: {
          type: "accuracy" as const,
          value: 100
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "combo_50",
        name: "Combo Master",
        description: "Alcance um combo de 50",
        icon: "🔥",
        category: "combo" as const,
        rarity: "common" as const,
        pointsReward: 75,
        requirements: {
          type: "combo" as const,
          value: 50
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "combo_100",
        name: "Combo Legend",
        description: "Alcance um combo de 100",
        icon: "⚡",
        category: "combo" as const,
        rarity: "rare" as const,
        pointsReward: 200,
        requirements: {
          type: "combo" as const,
          value: 100
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "games_10",
        name: "Jogador Dedicado",
        description: "Jogue 10 partidas",
        icon: "🎵",
        category: "games" as const,
        rarity: "common" as const,
        pointsReward: 150,
        requirements: {
          type: "games_played" as const,
          value: 10
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "games_50",
        name: "Veterano",
        description: "Jogue 50 partidas",
        icon: "🎼",
        category: "games" as const,
        rarity: "rare" as const,
        pointsReward: 300,
        requirements: {
          type: "games_played" as const,
          value: 50
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "perfect_songs_5",
        name: "Perfeccionista",
        description: "Complete 5 músicas com 100% de precisão",
        icon: "🏆",
        category: "special" as const,
        rarity: "epic" as const,
        pointsReward: 400,
        requirements: {
          type: "perfect_songs" as const,
          value: 5
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "rank_s",
        name: "Rank S",
        description: "Alcance rank S em uma partida",
        icon: "💫",
        category: "special" as const,
        rarity: "epic" as const,
        pointsReward: 350,
        requirements: {
          type: "rank_achievement" as const,
          value: 5
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "consecutive_wins_5",
        name: "Sequência Vitoriosa",
        description: "Vence 5 partidas consecutivas",
        icon: "🔥",
        category: "special" as const,
        rarity: "rare" as const,
        pointsReward: 250,
        requirements: {
          type: "consecutive_wins" as const,
          value: 5
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "music_master_level_5",
        name: "Mestre da Música",
        description: "Alcance nível 5 de domínio em uma música",
        icon: "🎼",
        category: "music_specific" as const,
        rarity: "epic" as const,
        pointsReward: 300,
        requirements: {
          type: "music_mastery" as const,
          value: 5
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "daily_challenge_master",
        name: "Desafiador Diário",
        description: "Complete 7 desafios diários",
        icon: "📅",
        category: "daily_challenge" as const,
        rarity: "epic" as const,
        pointsReward: 400,
        requirements: {
          type: "daily_goal" as const,
          value: 7
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "season_champion",
        name: "Campeão da Temporada",
        description: "Alcance 100.000 pontos em uma temporada",
        icon: "🏆",
        category: "season_challenge" as const,
        rarity: "legendary" as const,
        pointsReward: 600,
        requirements: {
          type: "season_goal" as const,
          value: 100000
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]

    const premiumFeatures = [
      {
        id: "custom_theme",
        name: "Tema Personalizado",
        description: "Desbloqueie temas visuais exclusivos",
        icon: "🎨",
        category: "cosmetic" as const,
        pointsCost: 500,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "early_access",
        name: "Acesso Antecipado",
        description: "Jogue músicas antes do lançamento oficial",
        icon: "🚀",
        category: "early_access" as const,
        pointsCost: 1000,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "exclusive_songs",
        name: "Músicas Exclusivas",
        description: "Acesso a músicas exclusivas premium",
        icon: "🎵",
        category: "exclusive" as const,
        pointsCost: 750,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "double_points",
        name: "Pontos Duplos",
        description: "Ganhe o dobro de pontos por 24 horas",
        icon: "⚡",
        category: "gameplay" as const,
        pointsCost: 300,
        isActive: true,
        isLimited: true,
        availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "practice_mode",
        name: "Modo Prática",
        description: "Modo de prática sem pontuação",
        icon: "🎯",
        category: "gameplay" as const,
        pointsCost: 400,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]

    await achievementsCollection.deleteMany({})
    await premiumFeaturesCollection.deleteMany({})

    await achievementsCollection.insertMany(achievements)
    await premiumFeaturesCollection.insertMany(premiumFeatures)

    return NextResponse.json({
      success: true,
      achievementsCount: achievements.length,
      premiumFeaturesCount: premiumFeatures.length
    })
  } catch (error) {
    console.error("Error seeding achievements:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
