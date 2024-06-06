import { Select, SelectProps } from '@futureverse/component-library'
import * as sdk from '@futureverse/experience-sdk'
import { MenuItem, SelectChangeEvent } from '@mui/material'
import * as t from '@sylo/io-ts'
import React from 'react'
import { COUNTRYCODES } from '../../common/constants'
import { styled } from '../../styles'

type CountryCodeSelectionProps = Omit<SelectProps, 'children'> & {
  selectedCountryCode: string
  setSelectedCountryCode: (code: string) => void
}

const CountryCodeSelect: React.FC<CountryCodeSelectionProps> = ({
  selectedCountryCode,
  setSelectedCountryCode,
  ...props
}) => {
  const handleChange = React.useCallback(
    (e: SelectChangeEvent<unknown>) => {
      const decodedCode = sdk.hush(t.string.decode(e.target.value))
      if (decodedCode != null) {
        setSelectedCountryCode(decodedCode)
      }
    },
    [setSelectedCountryCode]
  )

  return (
    <Select
      label="Area"
      value={selectedCountryCode}
      onChange={handleChange}
      renderValue={(selected) => {
        const decodedCode = sdk.hush(t.string.decode(selected))
        return <StyledCode>+{decodedCode}</StyledCode>
      }}
      sx={{ paddingLeft: 0, maxWidth: '120px' }}
      MenuProps={{
        PaperProps: {
          sx: {
            marginTop: '8px',
          },
        },
        MenuListProps: {
          sx: {
            maxHeight: '320px',
            overflowY: 'auto',
            border: '1px solid gray',
            borderLeft: 'none',
            borderRight: 'none',
            borderBottom: 'none',
          },
        },
      }}
      {...props}
    >
      {COUNTRYCODES.map((code) => (
        <MenuItem key={code} value={code}>
          <StyledCode>+{code}</StyledCode>
        </MenuItem>
      ))}
    </Select>
  )
}

export default CountryCodeSelect

const StyledCode = styled('p', {
  color: '$colorPrimary',
  fontFamily: 'ObjektivMk1Thin',
  lineHeight: 1.48,
})
