import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Game from '#models/game'
import * as relations from '@adonisjs/lucid/types/relations'
import Tile from "#models/tile";

export default class Draw extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameId: number

  @column()
  declare tileId: number

  @column()
  declare order: number // orden en que fue sorteada

  @column.dateTime()
  declare revealedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Game)
  declare game: relations.BelongsTo<typeof Game>

  @belongsTo(() => Tile)
  declare tile: relations.BelongsTo<typeof Tile>
}
