// import type { HttpContext } from '@adonisjs/core/http'

import { HttpContext } from '@adonisjs/core/http'
import Draw from '#models/draw'
import Game from '#models/game'
import { DateTime } from 'luxon'

export default class DrawsController {
  public async listDraws({ auth, params, response }: HttpContext): Promise<void> {
    await auth.use('api').authenticate()
    const game = await Game.find(params.id)
    if (!game) return response.notFound({ message: 'Game not found' })

    if (game.status === 'waiting') {
      return response.badRequest({ message: 'La partida no ha comenzado' })
    }

    const draws = await Draw.query()
      .where('game_id', game.id)
      .orderBy('order', 'asc')
      .preload('tile')

    return response.ok({ draws })
  }

  public async nextDraw({ auth, params, response }: HttpContext): Promise<void> {
    const user = await auth.use('api').authenticate()
    const game = await Game.find(params.id)
    if (game?.userId !== user.id) return response.notFound({ message: 'Game not found' })

    if (game.status !== 'in_progress') {
      return response.notFound({ message: 'La partida no ha comenzado' })
    }

    const next = await Draw.query()
      .where('game_id', game.id)
      .whereNull('revealed_at')
      .orderBy('order', 'asc')
      .first()

    if (!next) {
      return response.ok({ message: 'Ya no hay más cartas en el mazo' })
    }

    next.revealedAt = DateTime.now()
    await next.save()
    await next.load('tile')

    return response.ok({
      tile: next.tile,
      order: next.order,
    })
  }
}
