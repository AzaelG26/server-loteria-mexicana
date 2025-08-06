import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Card from '#models/card'
import * as relations from '@adonisjs/lucid/types/relations'
import Tile from '#models/tile'

export default class Mark extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare cardId: number

  @column()
  declare tileId: number

  @belongsTo(() => Card)
  declare card: relations.BelongsTo<typeof Card>

  @belongsTo(() => Tile)
  declare tile: relations.BelongsTo<typeof Tile>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
