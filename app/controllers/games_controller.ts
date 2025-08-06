// import type { HttpContext } from '@adonisjs/core/http'

import { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import Tile from '#models/tile'

export default class GamesController {
  public async index({ auth, response }: HttpContext): Promise<void> {
    const user = await auth.use('api').authenticate()
    if (!user) {
      return response.unauthorized({ message: 'No autenticado' })
    }
    const games = await Game.query().where('status', 'waiting').preload('host').preload('players')

    if (games.length === 0) {
      return response.ok({ message: 'No hay partidas disponibles', games: [] })
    }

    return response.ok({ games })
  }

  public async store({ auth, response }: HttpContext): Promise<void> {
    try {
      const user = await auth.use('api').authenticate()
      if (!user) {
        return response.unauthorized({ message: 'No autenticado' })
      }
      const game = await Game.create({
        userId: user.id,
        status: 'waiting',
      })
      return response.created({
        message: 'Game created successfully',
        game: game,
      })
    } catch (err) {
      console.error(err)
      return response.internalServerError({ message: 'Error al crear partida' })
    }
  }

  public async show({ params, response }: HttpContext): Promise<void> {
    const game = await Game.find(params.id)

    if (!game) {
      return response.notFound({ message: 'Game not found' })
    }

    await game.load('host')
    return response.ok({ game })
  }

  public async start({ auth, params, response }: HttpContext): Promise<void> {
    try {
      const user = await auth.use('api').authenticate()
      const game = await Game.find(params.id)
      if (!game) {
        return response.notFound({ message: 'Partida no encontrada' })
      }

      if (game.userId !== user.id) {
        return response.forbidden({ message: 'Solo el anfitrión puede iniciar la partida' })
      }

      await game.load('players', (query) => {
        query.where('has_left', false)
      })
      const activePlayers = game.players ?? []
      const playerCount = activePlayers.length

      if (playerCount < 4) {
        return response.badRequest({
          message: 'Se necesitan al menos 4 jugadores para iniciar la partida',
        })
      }

      if (game.status !== 'waiting') {
        return response.badRequest({ message: 'La partida ya está en progreso o finalizada' })
      }
      game.status = 'in_progress'
      await game.save()

      // Barajar todas las tiles y generar draws
      const allTiles = await Tile.all()
      const shuffled = allTiles.sort(() => 0.5 - Math.random())

      await Promise.all(
        shuffled.map((tile, idx) =>
          game.related('draws').create({
            tileId: tile.id,
            order: idx + 1,
          } as any)
        )
      )
      return response.ok({
        message: 'Partida iniciada',
        status: game.status,
        totalPlayers: playerCount,
        totalDraws: shuffled.length,
      })
    } catch (err) {
      console.error('error iniciando la partida', err)
    }
  }
}
