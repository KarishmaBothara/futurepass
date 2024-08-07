import Link from 'next/link'

export default function Index() {
  return (
    <div className="index page">
      <div
        id="index__logout"
        className="index__logout absolute top-normal right-normal border border-white rounded-xl py-extraSmall px-small font-ObjektivMk1Medium text-large"
      >
        <Link
          id="index__logout_link"
          className="index__logout_link"
          href="/session/end"
        >
          Logout
        </Link>
      </div>

      <img
        className="index__fv_image"
        id="index__fv_image"
        src="/image/favicon-196x196.png"
        alt="futureverse"
      />
    </div>
  )
}
