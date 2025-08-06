import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Game from '#models/game'
import * as relations from '@adonisjs/lucid/types/relations'
import Card from '#models/card'
import User from '#models/user'

export default class GamePlayer extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameId: number

  @column()
  declare userId: number

  @column()
  declare cardId: number

  @column()
  declare isWinner: boolean

  @column()
  declare isBanned: boolean

  @column()
  declare hasLeft: boolean

  @belongsTo(() => Game)
  declare game: relations.BelongsTo<typeof Game>

  @belongsTo(() => User)
  declare user: relations.BelongsTo<typeof User>

  @belongsTo(() => Card)
  declare card: relations.BelongsTo<typeof Card>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
