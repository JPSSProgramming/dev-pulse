import { Box, Typography } from '@mui/material'
import { rollLinkStyles } from '../../styles/components/layoutStyles'

export default function RollLink({
  label,
  active,
  dimmed,
  number,
  onClick,
  hidden = false,
}: {
  label: string
  active: boolean
  dimmed: boolean
  number: string
  onClick: () => void
  hidden?: boolean
}) {
  return (
    <Box
      component="button"
      type="button"
      className="roll-link"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      sx={rollLinkStyles.root(active, dimmed, hidden)}
    >
      <Box className="roll-text" sx={rollLinkStyles.text} aria-hidden>
        <Typography component="span" className="roll-text-outline" sx={rollLinkStyles.outlineText(active)}>
          {label}
        </Typography>
        <Typography component="span" className="roll-text-wipe" sx={rollLinkStyles.wipeText(active)}>
          {label}
        </Typography>
      </Box>
      <Typography
        component="span"
        className="roll-number"
        sx={rollLinkStyles.number}
        aria-hidden
      >
        {number}
      </Typography>
    </Box>
  )
}
