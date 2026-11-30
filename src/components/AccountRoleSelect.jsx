import { accountRoleLabels } from '../utils/account'

export default function AccountRoleSelect(props) {
  return (
    <select {...props}>
      {Object.entries(accountRoleLabels).map(([role, label]) => (
        <option key={role} value={role}>{label}</option>
      ))}
    </select>
  )
}
