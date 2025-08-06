// import type { HttpContext } from '@adonisjs/core/http'

import { HttpContext } from '@adonisjs/core/http'
import GamePlayer from '#models/game_player'
import Draw from '#models/draw'
import Mark from '#models/mark'
import Game from '#models/game'

export default class MarksController {
  public async mark({ auth, request, params, response }: HttpContext): Promise<void> {
    const user = await auth.use('api').authenticate()
    const gameId = params.id
    const { tile_id, game_player_id } = request.only(['tile_id', 'game_player_id'])

    // validar que el jugador es quien dice ser (puedes verificar que game_player.userId === user.id)
    const gamePlayer = await GamePlayer.find(game_player_id)
    if (!gamePlayer || gamePlayer.userId !== user.id) {
      return response.forbidden({ message: 'No puedes marcar por otro jugador' })
    }

    // verificar que esa tile está en su carta
    const card = await gamePlayer.related('card').query().first()
    let grid: number[] = []
    if (card) {
      if (typeof card.grid === 'string') {
        grid = JSON.parse(card.grid)
      } else if (Array.isArray(card.grid)) {
        grid = card.grid
      }
    }
    if (!grid.includes(tile_id)) {
      return response.badRequest({ message: 'La carta no está en tu tabla' })
    }

    // crear marca (evitar duplicados)
    const existing = await Mark.query()
      .where('card_id', card?.id)
      .andWhere('tile_id', tile_id)
      .first()

    if (existing) {
      return response.badRequest({ message: 'Ya marcaste esta carta' })
    }

    await Mark.create({
      cardId: card?.id,
      tileId: tile_id,
    })

    return response.ok({ message: 'Marcado correctamente' })
  }

  public async claimWin({ auth, request, params, response }: HttpContext): Promise<void> {
    const user = await auth.use('api').authenticate()
    const gameId = params.id
    const { game_player_id } = request.only(['game_player_id'])

    const game = await Game.find(gameId)
    if (!game) return response.notFound()

    const gamePlayer = await GamePlayer.query().where('id', game_player_id).preload('card').first()

    if (!gamePlayer || gamePlayer.userId !== user.id) {
      return response.forbidden()
    }

    // Obtener los tiles de su carta
    let grid: number[] = []
    const card = gamePlayer.card
    if (card) {
      if (typeof card.grid === 'string') grid = JSON.parse(card.grid)
      else if (Array.isArray(card.grid)) grid = card.grid
    }
    // Obtener sus marcas
    const marks = await Mark.query().where('card_id', card?.id)
    const markedTileIds = marks.map((m) => m.tileId)

    // Obtener draws revelados hasta ahora
    const revealedDraws = await Draw.query().where('game_id', game.id).whereNotNull('revealed_at')
    const revealedTileIds = revealedDraws.map((d) => d.tileId)

    const allMarked = grid.every((tileId) => markedTileIds.includes(tileId))
    const allInRevealed = grid.every((tileId) => revealedTileIds.includes(tileId))

    if (!allMarked) {
      return response.badRequest({
        message: 'No puedes reclamar: tu carta no está completamente válida',
      })
    }

    if (!allInRevealed) {
      // Banear al jugador por reclamar prematuramente
      gamePlayer.isBanned = true
      await gamePlayer.save()
      return response.badRequest({
        message: 'Reclamaste sin que todas las cartas hayan salido. Has sido baneado.',
      })
    }

    gamePlayer.isWinner = true
    await gamePlayer.save()
    game.status = 'finished'
    await game.save()

    return response.ok({ message: '¡Felicidades! Ganaste la partida.' })
  }

  public async getMarks({ params, response }: HttpContext) {
    const gameId = params.id
    const marks = await Mark.query()
      .join('cards', 'marks.card_id', 'cards.id')
      .join('game_players', 'cards.game_player_id', 'game_players.id')
      .where('game_players.game_id', gameId)
      .select('marks.id as id', 'marks.card_id as card_id', 'marks.tile_id as tile_id')
    console.log('Marks:', marks)

    return response.ok({ marks })
  }
}
