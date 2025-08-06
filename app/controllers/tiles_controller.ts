// import type { HttpContext } from '@adonisjs/core/http'

import { HttpContext } from '@adonisjs/core/http'
import Tile from '#models/tile'

export default class TilesController {
  public async index({ response }: HttpContext) {
    const tiles = await Tile.query().orderBy('id', 'asc')
    return response.ok({ tiles })
  }
}
