import * as t from 'io-ts'
import React from 'react'
import { hush } from '../common'
import { styled } from '../styles'

const urlPattern =
  // eslint-disable-next-line no-useless-escape -- for some reason linter incorrectly parses this and thinks the escape is unnecessary
  /^(http|https):\/\/(?:[0-9]{1,3}\.){3}[0-9]{1,3}|localhost|(http|https):\/\/(?:[\w-]+\.)+[\w-]+(?:\:[0-9]+)?(\/.*)?$/

interface IRegistrationRequest {
  application_type: string
  redirect_uris: string[]
  client_name: string
  subject_type: string
  token_endpoint_auth_method: string
  grant_types: string[]
  response_types: string[]
}

interface IUpdateRequest extends IRegistrationRequest {
  client_id: string
}

const BasicResponse = {
  client_id: t.string,
  client_name: t.string,
  redirect_uris: t.array(t.string),
  registration_access_token: t.string,
}

const RegResponse = t.strict(BasicResponse)
type RegResponse = t.TypeOf<typeof RegResponse>

const ViewResponse = t.type(BasicResponse)
type ViewResponse = t.TypeOf<typeof ViewResponse>
type ClientType = 'web' | 'native'

export default function ManageClients() {
  //Register
  const [redirectUrls, setRedirectUrls] = React.useState<string[]>([])
  const [createClientType, setCreateClientType] =
    React.useState<ClientType>('web')
  const [updateClientType, setUpdateClientType] =
    React.useState<ClientType>('web')

  const [clientNameInput, setClientNameInput] = React.useState<string>('')
  const [redirectUrlInput, setRedirectUrlInput] = React.useState<string>('')
  const [isRegSuccess, setIsRegSuccess] = React.useState<boolean>(false)
  const [registeredClient, setRegisteredClient] = React.useState<RegResponse>()

  //View
  const [clientIdInput, setClientIdInput] = React.useState<string>('')
  const [accessTokenInput, setAccessTokenInput] = React.useState<string>('')
  const [isViewSuccess, setIsViewSuccess] = React.useState<boolean>(false)
  const [viewClient, setViewClient] = React.useState<ViewResponse>()

  //Update
  const [updatedRedirectUrls, setUpdatedRedirectUrls] = React.useState<
    string[]
  >([])

  const [clientIdUpdate, setClientIdUpdate] = React.useState<string>('')
  const [clientNameUpdate, setClientNameUpdate] = React.useState<string>('')
  const [redirectUrlUpdate, setRedirectUrlUpdate] = React.useState<string>('')
  const [redirectUrlReplace, setRedirectUrlReplace] =
    React.useState<boolean>(false)
  const [accessTokenUpdate, setAccessTokenUpdate] = React.useState<string>('')
  const [isUpdateSuccess] = React.useState<boolean>(false)
  const [UpdatedClient] = React.useState<ViewResponse>()

  React.useEffect(() => {
    if (redirectUrlInput.length !== 0) {
      const urls = redirectUrlInput.split(';').map((url) => url.trim())
      const validatedUrls = urls.filter((url) => {
        return urlPattern.test(url)
      })
      setRedirectUrls(validatedUrls)
    }

    if (redirectUrlUpdate.length !== 0) {
      const urls = redirectUrlUpdate.split(';').map((url) => url.trim())
      const validatedUrls = urls.filter((url) => {
        return urlPattern.test(url)
      })
      setUpdatedRedirectUrls(validatedUrls)
    }
  }, [redirectUrlInput, redirectUrlUpdate])

  const register = React.useCallback(async () => {
    if (
      clientNameInput.length !== 0 &&
      redirectUrls.length !== 0 &&
      createClientType.length
    ) {
      const data: IRegistrationRequest = {
        application_type: 'web',
        redirect_uris: redirectUrls,
        client_name: clientNameInput,
        subject_type: 'public',
        token_endpoint_auth_method: 'none',
        grant_types: ['implicit', 'authorization_code', 'refresh_token'],
        response_types: ['id_token', 'code', 'none'],
      }
      if (createClientType === 'native') {
        data.grant_types = ['authorization_code']
        data.response_types = ['code']
      }

      const response = await fetch(`/reg`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (response.ok && response.status === 201) {
        const client = hush(RegResponse.decode(await response.json()))
        if (client != null) {
          setRegisteredClient(client)
          setIsRegSuccess(true)
        }
      }
    }
  }, [clientNameInput, redirectUrls, createClientType])

  const getClient = async (clientId: string, accessToken: string) => {
    if (clientId.length !== 0 && accessToken.length !== 0) {
      return await fetch(`/reg/${clientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })
    }

    return
  }

  const view = React.useCallback(async () => {
    if (clientIdInput.length !== 0 && accessTokenInput.length !== 0) {
      const response = await getClient(clientIdInput, accessTokenInput)

      if (response?.ok && response.status === 200) {
        const client = hush(ViewResponse.decode(await response.json()))
        if (client != null) {
          setViewClient(client)
          setIsViewSuccess(true)
        }
      }
    }
  }, [clientIdInput, accessTokenInput])

  const update = React.useCallback(async () => {
    if (
      clientIdUpdate.length !== 0 &&
      clientNameUpdate.length !== 0 &&
      accessTokenUpdate.length !== 0 &&
      updatedRedirectUrls.length !== 0 &&
      updateClientType.length
    ) {
      //check if replace the existing redirect urls

      let existingRedirectUrls: string[] = []
      if (!redirectUrlReplace) {
        //get the existing redirect urls first
        const response = await getClient(clientIdUpdate, accessTokenUpdate)

        if (response?.ok && response.status === 200) {
          const client = hush(ViewResponse.decode(await response.json()))
          if (client != null) {
            existingRedirectUrls = client.redirect_uris
          }
        }
      }

      const data: IUpdateRequest = {
        application_type: 'web',
        redirect_uris: existingRedirectUrls.concat(updatedRedirectUrls),
        client_name: clientNameUpdate,
        subject_type: 'public',
        token_endpoint_auth_method: 'none',
        client_id: clientIdUpdate,
        grant_types: ['implicit', 'authorization_code', 'refresh_token'],
        response_types: ['id_token', 'code', 'none'],
      }

      if (updateClientType === 'native') {
        data.grant_types = ['authorization_code']
        data.response_types = ['code']
      }

      const response = await fetch(`/reg/${clientIdUpdate}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessTokenUpdate}`,
        },
        body: JSON.stringify(data),
      })

      if (response.ok && response.status === 200) {
        const buttonB = document.getElementById('viewButton')
        if (buttonB) {
          buttonB.click()
        }
      }
    }
  }, [
    clientIdUpdate,
    clientNameUpdate,
    accessTokenUpdate,
    updatedRedirectUrls,
    redirectUrlReplace,
    updateClientType,
  ])

  return (
    <div className="page">
      {isRegSuccess && (
        <StyledSuccess>
          <StyledSuccessContent>
            <h4>Client successfully registered !</h4>
            <span>Client id : {registeredClient?.client_id}</span>
            <span>Client name : {registeredClient?.client_name}</span>
            <span>
              Access Token : {registeredClient?.registration_access_token}
            </span>
            <div>
              <button
                onClick={() => {
                  if (registeredClient?.client_id != null) {
                    setClientIdInput(registeredClient.client_id)
                    setAccessTokenInput(
                      registeredClient.registration_access_token
                    )
                  }

                  setIsRegSuccess(false)
                }}
              >
                OK
              </button>
            </div>
          </StyledSuccessContent>
        </StyledSuccess>
      )}

      {isViewSuccess && (
        <StyledSuccess>
          <StyledSuccessContent>
            <h4>Client Details: </h4>
            {Object.entries(viewClient ?? {}).map(([key, value]) => (
              <span key={key}>
                {key}: {Array.isArray(value) ? value.join(', ') : value}
              </span>
            ))}
            <div>
              <button
                onClick={() => {
                  if (viewClient?.client_id != null) {
                    setClientIdUpdate(viewClient.client_id)
                    setClientNameUpdate(viewClient.client_name)
                    setAccessTokenUpdate(viewClient.registration_access_token)
                  }

                  setIsViewSuccess(false)
                }}
              >
                OK
              </button>
            </div>
          </StyledSuccessContent>
        </StyledSuccess>
      )}

      {isUpdateSuccess && (
        <StyledSuccess>
          <StyledSuccessContent>
            <h4>Client successfully updated !</h4>
            <span>Client name : {UpdatedClient?.client_name}</span>
            <span>
              Redirect URLs :{' '}
              {Array.isArray(UpdatedClient?.redirect_uris)
                ? UpdatedClient?.redirect_uris.join(', ')
                : UpdatedClient?.redirect_uris}
            </span>
            <div>
              <button>OK</button>
            </div>
          </StyledSuccessContent>
        </StyledSuccess>
      )}

      <StyledPageWrapper>
        <StyledTitleContainer>Manage Clients</StyledTitleContainer>
        <StyledContainer>
          <StyledRegContainer>
            <StyledSubTitleContainer>Register</StyledSubTitleContainer>
            <StyledForm>
              <StyledFormGroup>
                <span>Client Name</span>
                <input
                  type="text"
                  value={clientNameInput}
                  onChange={(event) => setClientNameInput(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Redirect URLs</span>
                <input
                  type="text"
                  placeholder="separate the urls using semicolon"
                  value={redirectUrlInput}
                  onChange={(event) => setRedirectUrlInput(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Client type</span>
                <fieldset>
                  <div>
                    <input
                      type="radio"
                      name="createClientType"
                      value="web"
                      id="radio-btn-web"
                      checked={createClientType === 'web'}
                      onChange={() => setCreateClientType('web')}
                    />
                    <label htmlFor="radio-btn-web">Web</label>
                  </div>
                  <div>
                    <input
                      type="radio"
                      name="createClientType"
                      value="native"
                      id="radio-btn-native"
                      checked={createClientType === 'native'}
                      onChange={() => setCreateClientType('native')}
                    />
                    <label htmlFor="radio-btn-native">Native</label>
                  </div>
                </fieldset>
              </StyledFormGroup>
              {/* <StyledFormGroup>
                <span></span>
                <ul>
                  {redirectUrls.map((url, index) => (
                    <li key={index}>{url}</li>
                  ))}
                </ul>
              </StyledFormGroup> */}
              <StyledFormGroup>
                <button
                  onClick={() => {
                    void register()
                  }}
                >
                  Register
                </button>
              </StyledFormGroup>
            </StyledForm>
          </StyledRegContainer>
          <StyledViewContainer>
            <StyledSubTitleContainer>View</StyledSubTitleContainer>
            <StyledForm>
              <StyledFormGroup>
                <span>Client Id</span>
                <input
                  type="text"
                  value={clientIdInput}
                  onChange={(event) => setClientIdInput(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Access Token</span>
                <input
                  type="text"
                  value={accessTokenInput}
                  onChange={(event) => setAccessTokenInput(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <button
                  id="viewButton"
                  onClick={() => {
                    void view()
                  }}
                >
                  View
                </button>
              </StyledFormGroup>
            </StyledForm>
          </StyledViewContainer>
          <StyledUpdateContainer>
            <StyledSubTitleContainer>Update</StyledSubTitleContainer>
            <StyledForm>
              <StyledFormGroup>
                <span>Client Id</span>
                <input
                  type="text"
                  value={clientIdUpdate}
                  onChange={(event) => setClientIdUpdate(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Client Name</span>
                <input
                  type="text"
                  value={clientNameUpdate}
                  onChange={(event) => setClientNameUpdate(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Redirect URLs</span>
                <input
                  type="text"
                  placeholder="separate the urls using semicolon"
                  value={redirectUrlUpdate}
                  onChange={(event) => setRedirectUrlUpdate(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Replace URLs</span>
                <input
                  type="checkbox"
                  checked={redirectUrlReplace}
                  onChange={() => setRedirectUrlReplace(!redirectUrlReplace)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Access Token</span>
                <input
                  type="text"
                  value={accessTokenUpdate}
                  onChange={(event) => setAccessTokenUpdate(event.target.value)}
                />
              </StyledFormGroup>
              <StyledFormGroup>
                <span>Client type</span>
                <fieldset>
                  <div>
                    <input
                      type="radio"
                      name="updateClientType"
                      value="web"
                      id="update-radio-btn-web"
                      checked={updateClientType === 'web'}
                      onChange={() => setUpdateClientType('web')}
                    />
                    <label htmlFor="update-radio-btn-web">Web</label>
                  </div>
                  <div>
                    <input
                      type="radio"
                      name="updateClientType"
                      value="native"
                      id="update-radio-btn-native"
                      checked={updateClientType === 'native'}
                      onChange={() => setUpdateClientType('native')}
                    />
                    <label htmlFor="update-radio-btn-native">Native</label>
                  </div>
                </fieldset>
              </StyledFormGroup>
              <StyledFormGroup>
                <button
                  onClick={() => {
                    void update()
                  }}
                >
                  Update
                </button>
              </StyledFormGroup>
            </StyledForm>
          </StyledUpdateContainer>
        </StyledContainer>
      </StyledPageWrapper>
    </div>
  )
}

const StyledPageWrapper = styled('div', {
  position: 'fixed',
  display: 'flex',
  flexDirection: 'column',
  padding: '$extraLarge',
  gap: '$extraLarge',
  width: '100%',
  height: '100%',
})

const StyledContainer = styled('div', {
  display: 'flex',
  flexDirection: 'row',
  width: '100%',
  fontSize: '$fontMedium',
  lineHeight: 1.48,
})

const StyledTitleContainer = styled('div', {
  display: 'flex',
  flexBasis: 'row',
  alignItems: 'center',
  gap: '$small',
  padding: '0 $extraLarge',
  fontFamily: '$ObjektivMk1Medium',
  fontSize: '36px',
})

const StyledSubTitleContainer = styled('div', {
  fontFamily: '$ObjektivMk1Medium',
  fontSize: '24px',
  marginBlockEnd: '$extraLarge',
})

const StyledRegContainer = styled('div', {
  display: 'flex',
  flexGrow: 1,
  justifyContent: 'space-between',
  alignContent: 'center',
  flexDirection: 'column',
  padding: '$extraLarge',
  gap: '$extraLarge',
})

const StyledForm = styled('div', {
  flexDirection: 'column',
  flexGrow: 1,
  justifyContent: 'space-between',
  alignContent: 'center',
})

const StyledFormGroup = styled('div', {
  display: 'flex',
  flexDirection: 'row',
  gap: '$normal',
  paddingBlockEnd: '$large',

  '& > span': {
    display: 'flex',
    minWidth: '128px',
    alignItems: 'center',
  },

  '& > input': {
    border: '1px solid #ffffff',
    width: '100%',
    padding: '$extraSmall',
  },

  '& > button': {
    border: '1px solid #ffffff',
    borderRadius: '20px',
    padding: '$extraSmall',
    marginBlockStart: '$normal',
    width: '100%',
    cursor: 'pointer',
  },
})

const StyledViewContainer = styled('div', {
  display: 'flex',
  flexGrow: 1,
  justifyContent: 'space-between',
  alignContent: 'center',
  flexDirection: 'column',
  padding: '$extraLarge',
  gap: '$extraLarge',
})

const StyledUpdateContainer = styled('div', {
  display: 'flex',
  flexGrow: 1,
  justifyContent: 'space-between',
  alignContent: 'center',
  flexDirection: 'column',
  padding: '$extraLarge',
  gap: '$extraLarge',
})

const StyledSuccess = styled('div', {
  position: 'fixed',
  top: '0',
  bottom: '0',
  left: '0',
  right: '0',
  zIndex: '999',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  backdropFilter: 'blur(5px)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
})

const StyledSuccessContent = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  border: '1px solid #FFFFFF',
  backgroundColor: '#000000',
  padding: '20px',
  borderRadius: '5px',
  maxHeight: '480px',
  overflowY: 'scroll',

  '& > h4': {
    fontSize: '32px',
    textAlign: 'center',
  },

  '& > span': {
    fontSize: '24px',
    fontWeight: 'bold',
    lineHeight: '36px',
    padding: '$normal',
  },

  '& > div': {
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
  },

  '& > div > button': {
    marginBlockStart: '$normal',
    border: '1px solid #FFFFFF',
    borderRadius: '8px',
    cursor: 'pointer',
    padding: '$normal',
    width: '320px',
  },
})
