import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import GamePlayer from '#models/game_player'
import * as relations from '@adonisjs/lucid/types/relations'
import * as relations_1 from '@adonisjs/lucid/types/relations'
import Mark from '#models/mark'

export default class Card extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare grid: string // JSON con IDs de tiles

  @column()
  declare gamePlayerId: number

  @belongsTo(() => GamePlayer)
  declare gamePlayer: relations.BelongsTo<typeof GamePlayer>

  @hasMany(() => Mark)
  declare marks: relations_1.HasMany<typeof Mark>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
