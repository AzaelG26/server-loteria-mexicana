// import type { HttpContext } from '@adonisjs/core/http'

import { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import GamePlayer from '#models/game_player'
import Card from '#models/card'
import Tile from '#models/tile'

export default class GamePlayersController {
  async joinGame({ request, auth, response }: HttpContext): Promise<void> {
    try {
      const user = await auth.use('api').authenticate()
      const gameId = request.input('game_id')
      const game = await Game.find(gameId)

      if (!game) {
        return response.notFound({ error: 'Game not found' })
      }

      if (game.status !== 'waiting') {
        return response.badRequest({ message: 'La partida ya no acepta jugadores' })
      }

      const alreadyPlaying = await GamePlayer.query()
        .where('game_id', gameId)
        .andWhere('user_id', user.id)
        .first()

      if (alreadyPlaying) {
        return response.badRequest({ message: 'Ya estás dentro de una partida' })
      }

      const currentPlayers = await GamePlayer.query().where('game_id', gameId)
      if (currentPlayers.length >= 16) {
        return response.badRequest({ message: 'La partida está llena' })
      }

      // 1. Crear primero el GamePlayer SIN cardId aún
      const gamePlayer = await GamePlayer.create({
        gameId: game.id,
        userId: user.id,
        isWinner: false,
        isBanned: false,
      })

      // 2. Generar 16 tiles aleatorios para la carta
      const allTiles = await Tile.all()
      const shuffled = allTiles.sort(() => 0.5 - Math.random())
      const selectedTiles = shuffled.slice(0, 16).map((t) => t.id)
      if (selectedTiles.length < 16) {
        console.error('Error: se generaron menos de 16 tiles')
        return response.internalServerError({ message: 'No se pudo generar una carta válida' })
      }
      // 3. Crear la carta con el gamePlayerId real
      const card = await Card.create({
        grid: JSON.stringify(selectedTiles),
        gamePlayerId: gamePlayer.id, // ahora sí es válido
      })
      console.log('Carta creada:', card)

      // 4. Actualizar el gamePlayer con el id de la carta
      gamePlayer.cardId = card.id
      await gamePlayer.save()

      // 5. Respuesta al cliente
      return response.created({
        message: 'Te uniste correctamente a la partida',
        player: {
          gameId: game.id,
          userId: user.id,
          cardId: card.id,
          tiles: selectedTiles,
          isBanned: gamePlayer.isBanned,
        },
      })
    } catch (error) {
      console.error('Error en joinGame:', error)
      return response.internalServerError({ message: 'Error al unirse a la partida' })
    }
  }

  async leftGame({ params, auth, response }: HttpContext): Promise<void> {
    const gameId = params.id; // <<-- aquí está el id real
    const user = await auth.use('api').authenticate();
    const game = await Game.find(gameId);
    if (!game) return response.notFound({ message: 'Partida no encontrada' });

    if (game.status !== 'in_progress')
      return response.badRequest({ message: 'La partida no esta en progreso' });

    const gamePlayer = await GamePlayer.query()
      .where('game_id', gameId)
      .andWhere('user_id', user.id)
      .first()

    if (!gamePlayer) return response.notFound({ message: 'No estás en esa partida' });
    if (gamePlayer.hasLeft) return response.badRequest({ message: 'Ya abandonaste la partida' });

    gamePlayer.hasLeft = true
    await gamePlayer.save()

    // ✅ Verificamos si ya no queda nadie más en la partida
    const remainingPlayers = await GamePlayer.query()
      .where('game_id', gameId)
      .andWhere('has_left', false)

    if (remainingPlayers.length === 0) {
      game.status = 'finished'
      await game.save()
      return response.ok({ message: 'Partida terminada por falta de jugadores' })
    }

    return response.ok({ message: 'Abandonaste la partida correctamente' });
  }

  async getPlayers({ params, response }: HttpContext): Promise<void> {
    const gameId = params.id

    const players = await GamePlayer.query()
      .where('game_id', gameId)
      .andWhere('has_left', false)
      .preload('user')
      .preload('card', (cardQuery) => {
        cardQuery.preload('marks') // trae las marcas de esa carta
      })

    const result = await Promise.all(
      players.map(async (player) => {
        let parsedGrid: number[] = []

        const grid = player.card?.grid

        if (Array.isArray(grid)) {
          parsedGrid = grid
        } else if (typeof grid === 'string') {
          try {
            parsedGrid = JSON.parse(grid)
          } catch (e) {
            console.error('❌ Error al parsear grid:', e, 'Contenido:', grid)
          }
        }

        // traer los tiles de la carta (ya lo haces en otro lado; si tienes relación puedes precargar)
        const tiles = parsedGrid.length ? await Tile.query().whereIn('id', parsedGrid) : []

        const orderedTiles = parsedGrid
          .map((id) => tiles.find((tile) => tile.id === id))
          .filter(Boolean)

        // Extraer marcas existentes en la carta
        const marks = player.card?.marks || []
        const markedTileIds = marks.map((m: any) => m.tileId)

        return {
          userId: player.userId,
          userName: player.user.fullName,
          cardId: player.cardId,
          card: orderedTiles,
          markedTileIds,
          isBanned: player.isBanned,
          hasLeft: player.hasLeft,
        }
      })
    )

    return response.ok({ players: result })
  }
}
