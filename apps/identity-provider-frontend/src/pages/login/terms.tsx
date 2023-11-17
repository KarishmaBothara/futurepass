import HCaptcha from '@hcaptcha/react-hcaptcha'
import * as E from 'fp-ts/Either'
import * as t from 'io-ts'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  FutureverseLogo,
  Icon,
  ProgressIndicator,
} from '../../components'
import { fadeInUp, styled } from '../../styles'

type Props = {
  sitekey: string
  identityProviderBackendUrl: string
}
export default function Terms(props: Props) {
  const [checked, setChecked] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isSuccess, setIsSuccess] = React.useState(false)
  const [error, setError] = React.useState<boolean>(false)
  const isLoadingRef = React.useRef(isLoading)
  const navigate = useNavigate()
  const [hCaptchaToken, setHCaptchaToken] = React.useState<string | null>(null)
  const hCaptchaRef = React.useRef<HCaptcha | null>(null)

  const acceptTerms = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      // TODO: should be replaced with defined type ASAP
      event.preventDefault() // don't submit form
      if (isLoadingRef.current) return
      if (!checked) return
      setIsLoading(true)
      setError(false)
      void (async () => {
        try {
          if (hCaptchaRef.current == null) {
            return
          }
          if (hCaptchaToken == null) {
            return
          }

          const response = await fetch(`${window.location.pathname}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token: hCaptchaToken }),
          })

          if (response.status === 200) {
            const outR = t
              .type({ redirectTo: t.string }, 'Response')
              .decode(await response.json())
            if (E.isLeft(outR)) {
              // TODO: show error message to user or something
              setError(true)
              return
            }

            setIsSuccess(true)
            setTimeout(() => {
              window.location.replace(outR.right.redirectTo)
            }, 3000)
          } else {
            // TODO: show error message to user or something
            setError(true)
          }
        } catch (e: unknown) {
          setError(true)
        } finally {
          setIsLoading(false)
        }
      })()
    },
    [checked, hCaptchaToken]
  )

  if (error) {
    return (
      <div className="page">
        <StyledContainer className="container">
          <StyledErrorTitleContainer>
            <Icon
              className="icon-right"
              icon="Warning"
              size={24}
              color="colorPrimary"
            />
            <h1>We’ve run into a slight problem.</h1>
          </StyledErrorTitleContainer>
          <StyledErrorText>
            We had trouble creating your FuturePass. Let’s try again.
          </StyledErrorText>
          <Button
            text="Try Again"
            gap={8}
            fontSize={14}
            iconSize={16}
            iconBackgroundSize={24}
            buttonType="roundPrimary"
            onClick={() => {
              setError(false)
              window.localStorage.clear()
              navigate(-1)
            }}
          />
          <StyledBackToWalletSelectionText
            onClick={() => {
              window.localStorage.clear()
              navigate(-1)
            }}
          >
            Back to wallet selection
          </StyledBackToWalletSelectionText>
          <FutureverseLogo />
        </StyledContainer>
      </div>
    )
  }

  if (isLoading || isSuccess) {
    return (
      <div className="page">
        <StyledContainer className="container">
          <ProgressIndicator
            state={isSuccess ? 'success' : 'loading'}
            title={
              isSuccess ? 'FuturePass created.' : 'Creating your FuturePass...'
            }
            text={isSuccess ? 'Redirecting...' : undefined}
          />
        </StyledContainer>
      </div>
    )
  }

  return (
    <div className="page">
      <StyledContainer className="container">
        <StyledTitleContainer>
          <h1>Terms and Conditions.</h1>
        </StyledTitleContainer>
        <StyledTextContainer>
          <p>These were created by lawyers. Scroll down and read.</p>
          <p>
            FuturePass is your portal in and out of apps, experiences and worlds
            throughout the Open Metaverse.
          </p>
          <p>
            It protects all aspects of your identity and data, it stores your
            assets, manages permissions, helps you build status and safeguards
            your funds wherever you go.
          </p>
          <p>
            Your FuturePass makes your journey simpler and safer than ever
            before.
          </p>

          <p>
            <strong>FuturePass Terms and Conditions&nbsp;</strong>
          </p>
          <p>
            These FuturePass Terms and Conditions (<strong>Terms</strong>) apply
            to all FuturePass Owners (“<strong>Owners</strong>”,
            <strong>&nbsp;</strong>“<strong>you</strong>”, “
            <strong>yourself</strong>”, “<strong>your</strong>”) – they govern
            use of your FuturePass within metaverse experiences. Please read
            these Terms carefully – by creating a FuturePass you agree to these
            Terms.&nbsp;
          </p>
          <p>
            In these Terms, references to “<strong>Futureverse</strong>”, “
            <strong>we</strong>”, “<strong>our</strong>” and “
            <strong>us</strong>” means Futureverse Corporation Limited, a New
            Zealand company with its registered office at 17 South Street,
            Newton, Auckland 1010, New Zealand, or to experiences hosted in the
            web3 environments (as the context requires).
          </p>
          <p>
            <strong>Early Access Version</strong>: We are currently rolling out
            an Early Access Version of FuturePass while we continue to build on
            the existing FuturePass functionalities. Certain FuturePass
            functions referred to in these Terms (such as Dashboards and
            Permissions) are not currently available – but we are working on
            operationalizing these (and other) FuturePass functions to improve
            your FuturePass user experience in the future.&nbsp;
          </p>
          <ol>
            <li>
              <strong>Definitions</strong>
              <ol>
                <li>
                  <strong>Assets</strong> means the digital assets,
                  collectibles, funds, keypairs, and other assets stored and
                  managed in your FuturePass in accordance with associated
                  Permissions. &nbsp;
                </li>
                <li>
                  <strong>Content</strong> means any content that is created,
                  posted, submitted, uploaded, or otherwise transmitted via a
                  FuturePass.
                </li>
                <li>
                  <strong>Custodial</strong> means a wallet where the private
                  keys are held and controlled by a third party.&nbsp;
                </li>
                <li>
                  <strong>Dashboard&nbsp;</strong>means the management dashboard
                  for your FuturePass which is accessible when logged into your
                  FuturePass via your Primary Wallet(s), where you can view,
                  manage, and update FuturePass details, including changing
                  Permissioned Wallets.
                </li>
                <li>
                  <strong>Experience</strong> means any Metaverse and/or web3
                  experience and/or application (App) that has adopted
                  FuturePass for identity and Asset management within their
                  experience/App.&nbsp;
                </li>
                <li>
                  <strong>FuturePass&nbsp;</strong>means an on-chain identity
                  contract that can be used to manage Assets and engage with
                  metaverse Experiences. A FuturePass is accessed by proving
                  ownership of a Permissioned Wallet.
                </li>
                <li>
                  <strong>Non-Custodial&nbsp;</strong>means a wallet where the
                  private keys are solely held and controlled by the user.&nbsp;
                </li>
                <li>
                  <strong>Permissioned Wallet&nbsp;</strong>means any Custodial
                  or Non-Custodial wallet that you have granted Permissions to
                  access and/or engage with your FuturePass, including and in
                  addition to your Primary Wallet(s).
                </li>
                <li>
                  <strong>Permissions&nbsp;</strong>means specific
                  authoriszations and/or restrictions a Permissioned Wallet has
                  to:
                  <ul className="alpha-list">
                    <li>Use a FuturePass to interact with Experiences; and</li>
                    <li>Access a FuturePass’ Assets and Content.</li>
                  </ul>
                  <p>
                    Available Permissions for a FuturePass will vary between
                    Permissioned Wallets across different Experiences and
                    Assets.&nbsp;
                  </p>
                </li>
                <li>
                  <strong>Primary Wallet&nbsp;</strong>means the main
                  Permissioned Wallet(s) (either Custodial or Non-custodial)
                  underpinning and with Permissions giving you access to your
                  FuturePass.
                </li>
                <li>
                  <strong>Vault&nbsp;</strong>means the Futureverse vault where
                  the private keypair(s) for Custodial Permissioned Wallets are
                  stored in an encrypted state. &nbsp;
                </li>
              </ol>
            </li>

            <li>
              <strong>FuturePass eligibility</strong>
              <ol>
                <li>
                  In order to create a FuturePass, you must:&nbsp;
                  <ul className="alpha-list">
                    <li>not already have a FuturePass;</li>
                    <li>have your own valid Permissioned Wallet; and</li>
                    <li>
                      if you are creating a FuturePass on behalf of a business
                      or other entity, you confirm that you have authority to
                      act on its behalf and that the entity agrees to these
                      Terms.
                    </li>
                  </ul>
                </li>
                <li>
                  Each FuturePass is limited to one identity (i.e., one
                  FuturePass Holder) only – the FuturePass Holder must validly
                  own or have the right to their Primary Wallet.&nbsp;
                </li>
                <li>
                  There is a limit of one (1) FuturePass per person/FuturePass
                  Holder – i.e. you can only create one (1) FuturePass.&nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>Creating a FuturePass</strong>
              <ol>
                <li>
                  You can create a FuturePass by connecting an existing
                  Non-Custodial Primary Wallet, or with a Custodial Primary
                  Wallet:&nbsp;
                  <ul className="alpha-list">
                    <li>
                      <strong>Non-Custodial</strong>: to create a FuturePass
                      using a Non-Custodial Primary Wallet you’ll need to:
                      <ul className="roman-numeric-list">
                        <li>
                          sign a prompted transaction using an existing
                          Non-Custodial wallet; and
                        </li>
                        <li>
                          agree to these Terms and read the{' '}
                          <a
                            href="https://futureverse.com/policies/futurepass-risk"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Risk Disclosure Statement
                          </a>
                          ; or
                        </li>
                      </ul>
                    </li>
                    <li>
                      <strong>Custodial</strong>:<strong>&nbsp;</strong>to
                      create a FuturePass using a Custodial Primary Wallet
                      you’ll need to:&nbsp;
                      <ul className="roman-numeric-list">
                        <li>
                          either login using your Google account or by entering
                          a 6-digit code sent to your email address. In this
                          scenario your Google credentials or email will
                          authorize access to a private key for your Primary
                          Wallet generated and stored by Futureverse in the
                          Futureverse Vault; and
                        </li>
                        <li>
                          agree to these Terms and read the{' '}
                          <a
                            href="https://futureverse.com/policies/futurepass-risk"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Risk Disclosure Statement
                          </a>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </li>
                <li>
                  You agree to provide us with any other information we may
                  reasonably request from time to time, for example where we
                  need to meet our own legal requirements.
                </li>
              </ol>
            </li>
            <li>
              <strong>FuturePass security&nbsp;</strong>
              <ol>
                <li>
                  You are responsible for maintaining security of your
                  FuturePass. Do not share access to your Primary Wallet(s) with
                  anyone else. Provided we have complied with our Custodial
                  Primary Wallet obligations (if any), you accept all risk of
                  any unauthorized use of or access to your FuturePass and any
                  actions and transactions made through the same.&nbsp;
                </li>
                <li>
                  <strong>Custodial Primary Wallet(s):&nbsp;</strong>where your
                  FuturePass has a Custodial Primary Wallet(s), the private
                  key(s) for your Primary Wallet(s) will be created, encrypted,
                  and stored in the Futureverse Vault. You can manage and change
                  your Primary Wallet(s) and Permissions through your
                  Dashboard.&nbsp;
                </li>
                <li>
                  <strong>Non-custodial Primary Wallet</strong>: where your
                  FuturePass has a Non-Custodial Primary Wallet(s), you have
                  sole control of and responsibility for your private key(s) and
                  for keeping access to your FuturePass via the Primary
                  Wallet(s) secure.&nbsp;
                </li>
                <li>
                  FuturePass security protocols will change in accordance with
                  any FuturePass updates you make between Custodial and
                  Non-Custodial Primary Wallets and Permissioned Wallets.&nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>Dashboard (‘Coming Soon’)</strong>
              <ol>
                <li>
                  Access to your Dashboard is not currently available in the
                  launch version of your FuturePass – we are working to roll out
                  this functionality soon.&nbsp;
                </li>
                <li>
                  You can only access your Dashboard (and make changes to your
                  FuturePass) when logged in through your Primary
                  Wallet(s).&nbsp;
                </li>
                <li>
                  Your Dashboard allows you to view, manage, update, and
                  customize your FuturePass at any time, including: &nbsp;
                  <ul className="alpha-list">
                    <li>
                      <strong>Primary Wallet(s):</strong> you can view, add, and
                      remove your Primary Wallet(s) including switching between
                      Custodial and Non-Custodial options (provided a FuturePass
                      must always have at least one (1) Primary Wallet at all
                      times).
                    </li>
                    <li>
                      <strong>Permissioned Wallet(s):&nbsp;</strong>you can
                      view, add, and remove your Permissioned Wallet(s) and
                      update associated Permissions for any Permissioned
                      Wallets. &nbsp;
                    </li>
                    <li>
                      <strong>Assets:</strong> you can view, manage, send, add,
                      remove, and use the Assets linked to your FuturePass,
                      including the Permissions relevant to any Asset.&nbsp;
                    </li>
                    <li>
                      <strong>History:&nbsp;</strong>you can review recent
                      FuturePass transactions and activity, including engagement
                      with Experiences.&nbsp;
                    </li>
                    <li>
                      <strong>Permissions:&nbsp;</strong>you can review, manage,
                      and update your Permissions (including transferring
                      Permissions between Permissioned Wallets (if any)).&nbsp;
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>Dashboard features:&nbsp;</strong>additional and/or
                  amended FuturePass management features may be available
                  through the Dashboard from time to time, including as we
                  launch the Dashboard and Permissions functions. Any updates
                  will not affect your ability to manage your Assets, Primary
                  Wallet, and Permissioned Wallet(s).&nbsp; &nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>Permissions (‘Coming Soon’)</strong>
              <ol>
                <li>
                  Permissions are not currently available in the launch version
                  of your FuturePass – we are working to roll out this
                  functionality soon.&nbsp;
                </li>
                <li>
                  You control how your FuturePass is accessed and used within
                  available Permissions. Experiences and Permissioned Wallets
                  can only engage with your FuturePass in the way you have
                  authorised (or, as the case may be, restricted) them to
                  through available Permissions.&nbsp;
                </li>
                <li>
                  You can manage and control your FuturePass accessibility and
                  activity by using Permissions to authorise and/or restrict
                  Permissioned Wallets to use your FuturePass to:&nbsp;
                  <ul className="alpha-list">
                    <li>
                      engage with Experiences (and each Experience’s ability to
                      engage with your FuturePass); and
                    </li>
                    <li>use/utilize your Assets.&nbsp; &nbsp; &nbsp;</li>
                  </ul>
                </li>
                <li>
                  You can review and update your Permissions through your
                  Dashboard at any time (once this function is available).
                </li>
              </ol>
            </li>
            <li>
              <strong>Content&nbsp;</strong>
              <ol>
                <li>
                  You are solely responsible and liable for all Content in
                  relation to your FuturePass.&nbsp;
                </li>
                <li>
                  You represent and warrant that your Content:&nbsp;
                  <ul className="alpha-list">
                    <li>
                      will not be defamatory, offensive, inappropriate,
                      inappropriate, hateful, violent, harmful, racist, or
                      libellous;
                    </li>
                    <li>
                      will not infringe any third-party copyright, patent, trade
                      mark(s), or other proprietary rights anywhere in the
                      world; and
                    </li>
                    <li>
                      will comply with all applicable laws and
                      regulations.&nbsp;
                    </li>
                  </ul>
                </li>
              </ol>
            </li>
            <li>
              <strong>Experiences and Permissioned Wallets</strong>
              <ol>
                <li>
                  You can use your FuturePass, and grant Permissions to any
                  Experience(s).&nbsp;
                </li>
                <li>
                  Where you use, access or otherwise engage in activity through
                  your FuturePass in any third-party Experience (i.e. a
                  non-Futureverse Experience), and/or grant Permissions to any
                  Permissioned Wallet(s), you acknowledge and confirm
                  that:&nbsp;
                  <ul className="alpha-list">
                    <li>
                      use of your FuturePass in any Experience and/or a
                      Permissioned Wallet’s interaction with your FuturePass,
                      may be subject to additional terms and conditions that are
                      specific to that Experience and/or Permissioned
                      Wallet;&nbsp;
                    </li>
                    <li>
                      we have no control over third-party Experiences and are
                      not responsible or liable for the availability of any
                      third-party or external Experience(s), or any content,
                      activities, material, and/or experiences available through
                      any third-party Experience(s);
                    </li>
                    <li>
                      we have no control over Permissioned Wallets and their
                      interaction with your FuturePass and/or Assets (in
                      accordance with Permissions or not) &nbsp;
                    </li>
                  </ul>
                </li>
                <li>
                  Where you use your FuturePass in any Futureverse Experience –
                  to the extent there is any inconsistency between these Terms
                  and the relevant terms and conditions for the Futureverse
                  Experience, the Experience terms and conditions will apply (to
                  the extent of the inconsistency). &nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>FuturePass use</strong>
              <ol>
                <li>
                  You are in control of your FuturePass, how it is used
                  (including through Permissions), and the way it interacts
                  on-chain with Experiences, Permissioned Wallets, and your
                  Assets, subject to applicable laws and these Terms.&nbsp;
                </li>
                <li>
                  Futureverse has provided the interface to create your on-chain
                  identity FuturePass. Once you have created your FuturePass,
                  Futureverse can only interact with your FuturePass in
                  accordance with relevant Permissions granted for Futureverse
                  Experiences.&nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>Intellectual property&nbsp;</strong>
              <ol>
                <li>
                  You are the owner and/or licensee of all Assets that you
                  choose to store, collect, manage, and/or use through your
                  FuturePass and of all Content you create or otherwise make
                  available through your FuturePass. &nbsp;
                </li>
                <li>
                  You grant Futureverse (and/or our licensors) a limited,
                  royalty-free, worldwide license to use your FuturePass Assets
                  for the sole purpose of and to the extent necessary to comply
                  with the Permissions granted to Futureverse.&nbsp;
                </li>
                <li>
                  You represent and warrant that you are the owner or valid
                  licensee of, or otherwise have all necessary intellectual
                  property rights in or to, the Assets you use in any
                  Futureverse Experience.&nbsp;
                </li>
                <li>
                  You indemnify Futureverse for any direct loss, damages, costs,
                  and/or expenses (including legal expenses) incurred by us
                  arising from or in connection with any infringement or alleged
                  infringement of third-party intellectual property rights
                  through your FuturePass activity (including use of any Assets)
                  in any Futureverse Experience.&nbsp;
                </li>
                <li>
                  Futureverse and/or our licensors reserve all rights in or to
                  Futureverse and Futureverse Experiences, and nothing in these
                  Terms constitutes a transfer or license of any of our (and/or
                  our third-party licensors’) intellectual property rights in
                  any Futureverse Experience.
                </li>
              </ol>
            </li>
            <li>
              <strong>Acknowledgements&nbsp;</strong>
              <ol>
                <li>
                  You acknowledge and confirm that use of your FuturePass may be
                  subject to applicable laws (in addition to these Terms) and
                  you represent and warrant that your use of your FuturePass
                  will at all times:&nbsp;
                  <ul className="alpha-list">
                    <li>comply with these Terms; and</li>
                    <li>comply with all applicable laws.</li>
                  </ul>
                </li>
                <li>
                  You are not required to pay any fees to create a FuturePass.
                  However, you are solely responsible and liable for any fees,
                  costs, expenses, gas, or other liabilities incurred through
                  FuturePass activity.&nbsp; &nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>Disclaimer – Risk Disclosure</strong>
              <ol>
                <li>
                  There are inherent risks associated with transactions and
                  activity conducted through your FuturePass – please refer to
                  our{' '}
                  <a
                    href="https://futureverse.com/policies/futurepass-risk"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Risk Disclosure Statement
                  </a>{' '}
                  for further information.&nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>
                FuturePass suspension, deactivation, and termination
              </strong>
              <ol>
                <li>
                  <strong>Deactivation:&nbsp;</strong>you can deactivate your
                  FuturePass by updating your Permissions&nbsp;&nbsp;through the
                  Dashboard to remove all Primary Wallet(s) and Permissioned
                  Wallets. Once you have removed/revoked all Permissions you
                  will no longer have access to your FuturePass.
                  Notwithstanding:&nbsp;
                  <ul className="alpha-list">
                    <li>
                      all on-chain activities conducted through your FuturePass
                      while it was active will remain visible; and
                    </li>
                    <li>
                      removal or revocation of certain Permissions may be
                      subject to applicable notice period(s) imposed by an
                      Experience and/or Permissioned Wallet before becoming
                      effective.&nbsp;
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>Suspension and termination:&nbsp;</strong>we reserve
                  the right to suspend and/or terminate use of your FuturePass
                  in Futureverse Experiences with immediate effect if at any
                  time we:&nbsp;
                  <ul className="alpha-list">
                    <li>
                      reasonably believe you have breached these Terms; and/or
                    </li>
                    <li>
                      reasonably suspect or reasonably believe that you have
                      used and/or are using your FuturePass to engage in any
                      form of illegal, illegitimate, unethical or offensive
                      conduct or activity/ies; and/or
                    </li>
                    <li>
                      are required to do so to meet our own legal
                      requirements.&nbsp;
                    </li>
                  </ul>
                </li>
              </ol>
            </li>
            <li>
              <strong>Privacy&nbsp;</strong>
              <ol>
                <li>
                  By creating a FuturePass, you acknowledge and consent to
                  Futureverse collecting, storing, and using personal
                  information associated with your FuturePass in accordance with
                  our{' '}
                  <a
                    href="http://www.futureverse.com/policies/privacy"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Privacy Policy
                  </a>{' '}
                  in order to comply with the Permissions granted to it for the
                  purpose of Futureverse Experiences.&nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>Limitation of liability&nbsp;</strong>
              <ol>
                <li>
                  Subject to clause 15.2, 15.3, and to the extent permitted by
                  law, Futureverse excludes and is not liable for any loss,
                  costs, liability, expenses, and/or damages (including direct,
                  indirect, incidental, consequential, or exemplary) arising
                  from or in relation to use of your FuturePass.&nbsp;
                </li>
                <li>
                  Futureverse’s total liability to you (whether in contract,
                  tort or otherwise):&nbsp;
                  <ol>
                    <ul className="alpha-list">
                      <li>
                        <strong>Custodial Primary Wallet:</strong> in relation
                        to a claim directly attributable to a breach by
                        Futureverse of its Custodial Vault obligations in
                        respect of your Custodial Primary Wallet, or through the
                        negligence of Futureverse, will be limited in aggregate
                        to the greater of:&nbsp;
                        <ul className="roman-numeric-list">
                          <li>
                            the market value of the Assets stored in your
                            FuturePass at the time of such breach which are
                            affected by the breach (causing you loss); and
                          </li>
                          <li>
                            the value of Futureverse’s applicable insurance
                            cover (if any).
                          </li>
                        </ul>
                      </li>
                      <li>
                        <strong>Non-Custodial Primary Wallet:</strong> in
                        relation to your FuturePass where your Primary
                        Wallet&nbsp;&nbsp;is Non-Custodial, shall be limited in
                        aggregate to the market value of the gas costs absorbed
                        by Futureverse in creating your FuturePass. &nbsp;
                      </li>
                    </ul>
                  </ol>
                </li>
                <li>
                  Where you are a “consumer” pursuant to the Consumer Guarantees
                  Act 1993 (<strong>CGA</strong>), nothing in these Terms limits
                  or excludes your rights under the CGA.
                </li>
              </ol>
            </li>
            <li>
              <strong>Tax</strong>
              <ol>
                <li>
                  You are solely responsible and liable for determining and
                  meeting your own tax obligations under any applicable laws in
                  any jurisdiction, in relation to your Assets, transactions,
                  and other activity conducted via your FuturePass. &nbsp;
                </li>
              </ol>
            </li>
            <li>
              <strong>General&nbsp;</strong>
              <ol>
                <li>
                  <strong>Updates:&nbsp;</strong>We may update or amend these
                  Terms from time to time (including to comply with changing
                  laws and in line with updates to FuturePass functions and
                  operations). If we make any material changes then we’ll notify
                  you via a notification (or something similar) when you log in
                  to your FuturePass, and provide a reasonable notice period
                  where relevant. If you do not agree to any changes, then you
                  may deactivate your FuturePass, or remove all Futureverse
                  Permissions via the Dashboard.&nbsp;&nbsp;If you do not
                  deactivate your FuturePass or remove all Futureverse
                  Permissions within any notice period provided, you will be
                  deemed to have accepted the changes to the Terms.
                  <strong>&nbsp;&nbsp;</strong>
                </li>
                <li>
                  <strong>Notices:&nbsp;</strong>any notices will be deemed to
                  be delivered to and received by you on that date that we issue
                  them to the Primary Wallet associated with your FuturePass.
                </li>
                <li>
                  <strong>Severability:&nbsp;</strong>If any provision contained
                  in these Terms is held to be invalid or unenforceable by any
                  competent authority, all other provisions of these Terms will
                  remain in full force and effective and will not in any way be
                  impaired.&nbsp;
                </li>
                <li>
                  <strong>Waiver:&nbsp;</strong>A failure to enforce and
                  provision of these Terms shall not constitute a waiver of such
                  provision unless it is in writing and signed by the party
                  providing the waiver.
                </li>
                <li>
                  <strong>Translation:&nbsp;</strong>Where these Terms and have
                  been translated into languages other than English and issued
                  by Futureverse as an official translated version of these
                  Terms, in the event of any discrepancy between the English and
                  the translated texts, the English text shall prevail and be
                  used to solve doubts of interpretation.&nbsp;
                </li>
                <li>
                  <strong>Governing law:&nbsp;</strong>These Terms are governed
                  by New Zealand law.&nbsp;
                </li>
              </ol>
            </li>
          </ol>
          <p>
            <strong>Last updated: 9 March 2023</strong>
          </p>
        </StyledTextContainer>

        <StyledFixedFooter>
          <StyledLabelCheckbox>
            <HCaptcha
              ref={hCaptchaRef}
              sitekey={props.sitekey}
              theme="dark"
              onVerify={token => setHCaptchaToken(token)}
            />
          </StyledLabelCheckbox>
          <StyledBlankSpace />
          <StyledLabelCheckbox>
            <label htmlFor="terms">
              <input
                type="checkbox"
                id="terms"
                checked={checked}
                onChange={() => setChecked(!checked)}
              />
              I agree to the terms and conditions
            </label>
          </StyledLabelCheckbox>
          <Button
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- isLoading could be true
            text={isLoading ? ' Loading...' : ' Create Account'}
            gap={8}
            fontSize={14}
            iconSize={16}
            iconBackgroundSize={24}
            buttonType="roundPrimary"
            onClick={acceptTerms}
            disabled={!checked || isLoading}
          />
          <FutureverseLogo />
        </StyledFixedFooter>
      </StyledContainer>
    </div>
  )
}

const StyledContainer = styled('div', {
  gap: '$extraLarge',
  paddingInline: '5px',
  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
  animation: `${fadeInUp} 500ms`,
  animationTimingFunction: 'ease-out',
  lineHeight: 1.48,
  maxHeight: 'calc(100vh - 100px)',
  overflow: 'auto',
  '@sm': {
    maxHeight: 'calc(100vh - 50px)',
  },
})

const StyledFixedFooter = styled('div', {
  position: 'absolute',
  bottom: 0,
  width: '100%',
  background: '#000000',
  paddingTop: '20px',
  paddingBottom: '40px',
  borderTop: '1px solid $colorQuaternary',

  '& > button': {
    margin: '20px auto',
  },
  '@sm': {
    paddingInline: '24px',
  },
})

const StyledTextContainer = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  textAlign: 'left',
  gap: '$normal',
  paddingInline: '40px',
  overflow: 'auto',
  marginBottom: '130px',
  color: '$colorSecondary',
  fontSize: '$fontSmall',
  fontFamily: '$ObjektivMk1Medium',
  '@sm': {
    fontSize: '$fontExtraSmall',
    paddingInline: '10px',
  },
})

const StyledLabelCheckbox = styled('div', {
  display: 'flex',
  justifyContent: 'center',

  label: {
    border: '1px solid $colorTertiary',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    fontSize: '$fontExtraSmall',
    padding: '18px',
    fontFamily: '$ObjektivMk1Medium',
    gap: '$small',
    borderRadius: '2px',
    flex: 'none',
    order: 1,
    flexGrow: 0,
    position: 'relative',
    transition: 'all 0.21s ease-in-out',

    '&:hover': {
      borderColor: '$colorPrimary',
      cursor: 'pointer',
    },

    '@sm': {
      width: '100%',
    },
  },
  input: {
    position: 'relative',
    marginRight: '10px',
    '&::before, &::after': {
      borderRadius: '1px',
      transition: 'all 0.21s ease-in-out',
    },
    '&:before,&checked:before': {
      border: '1px solid $colorTertiary',
      width: '13px',
      height: '13px',
      position: 'absolute',
    },
    '&:checked:before': {
      backgroundColor: '$colorPrimary',
      border: '1px solid $colorPrimary',
      content: ' ',
      display: 'block',
    },
    '&:before': {
      display: 'block',
      content: ' ',
      backgroundColor: '$colorBrand',
    },
    '&:checked:after': {
      content: ' ',
      display: 'inline-block',
      width: '4px',
      height: '9px',
      borderRight: '1px solid $colorBrand',
      borderBottom: '1px solid $colorBrand',
      position: 'absolute',
      transform: 'rotate(45deg)',
      top: '1px',
      left: '5px',
    },
  },
})

const StyledErrorTitleContainer = styled('div', {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '$small',
})

const StyledTitleContainer = styled('div', {
  flexContainerJustifyAlign: 'center',
  flexDirection: 'column',
  textAlign: 'center',
  gap: '$normal',

  variants: {
    noBottomMargin: {
      true: {
        marginBlockEnd: 'unset',
      },
    },
  },

  '& > h1': {
    fontSize: '$fontExtraLarge',
    fontFamily: '$ObjektivMk1Thin',
    fontWeight: 250,
    lineHeight: 1.2,

    '@sm': {
      fontSize: '$fontLarge',
    },
  },

  '& > p': {
    color: '$colorSecondary',
  },
})

const StyledErrorText = styled('p', {
  fontFamily: '$ObjektivMk1Medium',
  color: '$colorTertiary',
  fontSize: '$fontMedium',
})

const StyledBlankSpace = styled('div', {
  height: '20px',
})

const StyledBackToWalletSelectionText = styled('b', {
  fontFamily: '$ObjektivMk1Medium',
  color: '$colorPrimary',
  textDecoration: 'underline',

  '&:hover': {
    cursor: 'pointer',
  },
})
