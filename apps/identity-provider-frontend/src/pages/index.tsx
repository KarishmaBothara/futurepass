import { Link } from 'react-router-dom'

export default function Index() {
  return (
    <div>
      <h1>Futureverse Identity</h1>
      <div>
        <Link color="red" to="/session/end">
          Logout
        </Link>
      </div>
    </div>
  )
}
