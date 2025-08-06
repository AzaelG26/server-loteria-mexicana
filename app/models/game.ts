import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import GamePlayer from '#models/game_player'
import User from '#models/user'
import * as relations from '@adonisjs/lucid/types/relations'
import * as relations_1 from '@adonisjs/lucid/types/relations'
import Draw from '#models/draw'

export default class Game extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number // host

  @column()
  declare status: string // 'waiting', 'in_progress', etc.

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare host: relations.BelongsTo<typeof User>

  @hasMany(() => GamePlayer)
  declare players: relations_1.HasMany<typeof GamePlayer>

  @hasMany(() => Draw)
  declare draws: relations_1.HasMany<typeof Draw>
}
