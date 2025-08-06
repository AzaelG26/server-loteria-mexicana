// ejemplo de migration para agregar revealed_at
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class AddRevealedAtToDraws extends BaseSchema {
  protected tableName = 'draws'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.timestamp('revealed_at').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('revealed_at')
    })
  }
}
