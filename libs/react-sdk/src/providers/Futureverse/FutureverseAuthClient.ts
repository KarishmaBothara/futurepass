import { Environment, ENVIRONMENTS } from '@futureverse/experience-sdk'
import { CookieStorage } from 'cookie-storage'
import { jwtDecode } from 'jwt-decode'
import {
  AsyncStorage,
  ErrorResponse,
  SigninRedirectArgs,
  User,
  UserManager,
  UserManagerSettings,
  WebStorageStateStore,
} from 'oidc-client-ts'
import { UserSession } from '../../interfaces'
import { getUserFromToken } from '../../util/token'

const ID_TOKEN_RENEW_THRESHOLD_MS = 30 * 1000

interface AuthClientConfig {
  clientId: string
  redirectUri: string
  environment?: Environment
  responseType?: 'code' | 'id_token'
  userStore?: AsyncStorage | Storage
  clientSecret?: string
}

export enum UserState {
  SignedIn = 'SignedIn',
  SignedOut = 'SignedOut',
  SignInFailed = 'SignInFailed',
}

export type UserStateEventHandler = (
  userState: UserState,
  user: UserSession | null
) => void

export class FutureverseAuthClient {
  private _userManager: UserManager

  private _userStateHandler: UserStateEventHandler[] = []

  environment: Environment
  userState: UserState = UserState.SignedOut
  userSession: UserSession | null

  private idTokenRenewTimer: NodeJS.Timeout | null = null

  constructor(config: AuthClientConfig) {
    this.environment = config.environment ?? ENVIRONMENTS.production

    let userManagerSettings: UserManagerSettings = {
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: config.responseType,
      authority: `${this.environment.idpURL}`,
      scope: 'openid',
      automaticSilentRenew: false,
      userStore: new WebStorageStateStore({
        store:
          config.userStore ??
          new CookieStorage({ path: '/', sameSite: 'Strict' }),
        prefix: 'fv.',
      }),
    }

    if (config.clientSecret != null) {
      userManagerSettings = {
        disablePKCE: true,
        client_secret: config.clientSecret,
        ...userManagerSettings,
      }
    }

    this._userManager = new UserManager(userManagerSettings)

    this.userSession = null
    this._userManager.events.addUserLoaded(this._userLoaded.bind(this))
    this._userManager.events.addUserUnloaded(this._userUnloaded.bind(this))
  }

  async login(args?: SigninRedirectArgs) {
    await this._userManager.signinRedirect(args)
  }

  async silentLogin(args?: SigninRedirectArgs) {
    return await this._userManager.signinSilent(args)
  }

  async logout(opts?: { onBeforeRedirect?: () => Promise<void> }) {
    await this._userManager.removeUser()
    const url = `${this.environment.idpURL}/logout`
    try {
      await opts?.onBeforeRedirect?.()
    } catch (e) {
      // ignore
    }
    this.clearWagmiStorage()
    window.location.href = url
  }

  private clearWagmiStorage() {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith('wagmi.'))
    keys.forEach((k) => localStorage.removeItem(k))
  }

  async loadUser() {
    let user: User | null = await this._userManager.getUser()
    if (!user) {
      try {
        user = await this._userManager.signinRedirectCallback()
      } catch (error) {
        if (error instanceof ErrorResponse) {
          return this._updateUserSession(UserState.SignInFailed, null)
        }
        return this._updateUserSession(UserState.SignedOut, null)
      }
    }
    return this._updateUserSession(
      user ? UserState.SignedIn : UserState.SignedOut,
      user
    )
  }

  addUserStateListener(cb: UserStateEventHandler) {
    this._userStateHandler.push(cb)
  }
  removeUserStateListener(cb: UserStateEventHandler) {
    const index = this._userStateHandler.indexOf(cb)
    if (index > -1) {
      this._userStateHandler.splice(index, 1)
    }
  }

  private _sessionFromUser(user: User | null): UserSession | null {
    if (!user || !user.id_token) {
      return null
    }
    const profile = getUserFromToken(user.id_token)
    if (!profile) {
      return null
    }
    return {
      eoa: profile.eoa,
      chainId: profile.chainId,
      custodian: profile.custodian,
      linked: [{ eoa: profile.eoa, chainId: profile.chainId }],
      user,
    }
  }

  private _userLoaded(user: User) {
    this._updateUserSession(UserState.SignedIn, user)
  }
  private _userUnloaded() {
    this._updateUserSession(UserState.SignedOut, null)
  }

  private _updateUserSession(userState: UserState, user: User | null) {
    if (user) {
      this.startIdTokenRenewTimer(user)
    } else {
      this.stopIdTokenRenewTimer()
    }

    this.userSession = this._sessionFromUser(user)
    this.userState = userState

    this._userStateHandler.forEach((handler) => {
      handler(this.userState, this.userSession)
    })

    return this.userSession
  }

  /**
   * Starts a timer that would refresh the ID-Token in future.
   * If it fails to re-new the ID-Token then it would force the application to sign out.
   *
   * @private
   * @param {User} user - The user object containing the ID token and expiration details.
   * @returns {void}
   */
  private startIdTokenRenewTimer(user: User) {
    const existingIdToken = this.userSession?.user?.id_token
    const newIdToken = user.id_token

    if (
      existingIdToken != null &&
      newIdToken != null &&
      existingIdToken == newIdToken &&
      this.idTokenRenewTimer != null
    ) {
      return
    }
    const idToken = user.id_token
    if (idToken == null) {
      return
    }
    const jwt = jwtDecode(idToken)
    const exp = (jwt.exp ?? 0) * 1000
    const now = Date.now()
    const expired = now > exp

    const invokeIn = expired ? 0 : exp - now - ID_TOKEN_RENEW_THRESHOLD_MS

    if (this.idTokenRenewTimer != null) {
      clearTimeout(this.idTokenRenewTimer)
    }
    this.idTokenRenewTimer = setTimeout(async () => {
      try {
        // attempt to login, i.e. renew IdToken
        await this.silentLogin()
      } catch (error) {
        if (error instanceof ErrorResponse) {
          try {
            // grant is expired, idToken cannot be renewed, signing out now
            await this._userManager.signoutSilent()
          } catch (e) {
            // ignore
          } finally {
            this._updateUserSession(UserState.SignedOut, null)
          }
        }
      }
    }, invokeIn)
  }

  /**
   * Stops the timer responsible for renewing the ID token.
   *
   * @private
   * @returns {void}
   */
  private stopIdTokenRenewTimer() {
    if (this.idTokenRenewTimer) {
      clearTimeout(this.idTokenRenewTimer)
    }
  }
}
