/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import AuthController from '#controllers/auth_controller'
import GamesController from '#controllers/games_controller'
import GamePlayersController from '#controllers/game_players_controller'
import DrawsController from '#controllers/draws_controller'
import MarksController from '#controllers/marks_controller'
import TilesController from '#controllers/tiles_controller'

router.get('/auth/validate', async ({ auth }) => {
  await auth.use('api').authenticate()
  return { valid: true, user: auth.user }
})

router.get('/games', [GamesController, 'index'])
router.post('/login', [AuthController, 'login'])
router.post('/register', [AuthController, 'register'])
router
  .group(() => {
    router.get('/me', [AuthController, 'me'])
    router.post('/logout', [AuthController, 'logout'])
    router.post('/games/store', [GamesController, 'store'])
    router.post('/games/join', [GamePlayersController, 'joinGame'])
    router.get('/games/:id', [GamesController, 'show'])
    router.get('/games/:id/players', [GamePlayersController, 'getPlayers'])

    // Dentro de partida
    router.post('/games/:id/start', [GamesController, 'start'])
    router.get('/games/:id/draws', [DrawsController, 'listDraws'])
    router.post('/games/:id/draws/next', [DrawsController, 'nextDraw'])
    router.post('/games/:id/mark', [MarksController, 'mark'])
    router.get('/games/:id/marks', [MarksController, 'getMarks'])
    router.get('/tiles', [TilesController, 'index'])
    router.post('/games/:id/claim-win', [MarksController, 'claimWin'])
    router.post('/games/:id/left', [GamePlayersController, 'leftGame'])
  })
  .use(middleware.auth())
