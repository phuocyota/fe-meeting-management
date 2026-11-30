export const accountRoleLabels = {
  basic: 'Thường',
  pro: 'Pro',
  admin: 'Quản trị',
}

export function accountCredentials(form) {
  const name = form.get('name').trim()
  const username = form.get('username').trim().toLowerCase()
  const password = form.get('password')
  if (!name || [...name].length > 100)
    throw new Error('Tên hiển thị phải có từ 1 đến 100 ký tự.')
  if (!/^[a-z0-9._-]{3,50}$/.test(username))
    throw new Error('Tên đăng nhập từ 3 đến 50 ký tự, chỉ gồm chữ a-z, số và dấu . _ -.')
  if ([...password].length < 8 || [...password].length > 200)
    throw new Error('Mật khẩu phải có từ 8 đến 200 ký tự.')
  return { name, username, password }
}
