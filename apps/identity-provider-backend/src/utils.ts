export const isJwtFormat = (token: string): boolean => {
  // Regular expression to match JWT format
  const jwtRegex = /^[A-Za-z0-9-_]+?\.[A-Za-z0-9-_]+?\.?[A-Za-z0-9-_+/]*$/

  // Check if the token matches the JWT format
  return jwtRegex.test(token)
}
