import Link from 'next/link'
import { styled } from '../styles'

export default function Index() {
  return (
    <div className="page">
      <StyledLogoutLink>
        <Link color="red" href="/session/end">
          Logout
        </Link>
      </StyledLogoutLink>

      <img src="/image/favicon-196x196.png" alt="futureverse" />
    </div>
  )
}

const StyledLogoutLink = styled('div', {
  position: 'absolute',
  top: '$normal',
  right: '$normal',
  border: '1px solid white',
  borderRadius: '12px',
  padding: '$extraSmall $small',
  fontFamily: '$ObjektivMk1Medium',
  fontSize: '$large',
})
