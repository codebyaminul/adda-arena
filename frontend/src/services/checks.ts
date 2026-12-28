// FR-03: checks for the account forms, in the browser. The server checks the same rules again.
// Each check gives back the message to show, or '' when the value is fine.

export function checkName(name: string) {
  if (name.trim().length < 2) return 'Name needs at least 2 letters.'
  return name.trim().length > 60 ? 'Name can have at most 60 letters.' : ''
}

export function checkEmail(email: string) {
  // Something, then @, then something with a dot in it. No spaces.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Enter a correct email, like name@example.com.'
}

export function checkPhone(phone: string) {
  // 01 and then 9 more digits
  return /^01\d{9}$/.test(phone.trim()) ? '' : 'Enter an 11 digit mobile number, like 01712345678.'
}

export function checkNewPassword(password: string) {
  if (password.length < 8) return 'Password needs at least 8 characters.'
  return password.length > 72 ? 'Password can have at most 72 characters.' : ''
}
