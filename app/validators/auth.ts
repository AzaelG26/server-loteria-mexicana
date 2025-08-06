import vine from '@vinejs/vine'

const loginValidator = vine.compile(
  vine.object({
    email: vine.string().email(),
    password: vine.string().minLength(8),
  })
)

const registerValidator = vine.compile(
  vine.object({
    fullName: vine.string(),
    email: vine.string(),
    password: vine.string(),
  })
)

export { loginValidator, registerValidator }
