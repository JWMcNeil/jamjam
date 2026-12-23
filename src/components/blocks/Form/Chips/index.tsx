'use client'

import type { Control, FieldErrorsImpl } from 'react-hook-form'

import { Controller } from 'react-hook-form'
import { Chip } from '@/components/ui/chip'
import React from 'react'
import { getIcon } from '@/utilities/icons'

import { Error } from '../Error'
import { Label } from '@/components/ui/label'

export type ChipsField = {
  name: string
  label?: string | null
  required?: boolean | null
  options?: Array<{ label: string; icon: string; id?: string | null }> | null
  defaultValue?: string[] | null
  errors: Partial<FieldErrorsImpl>
  control: Control
}

export const Chips: React.FC<ChipsField> = ({
  name,
  label,
  required,
  options = [],
  defaultValue,
  errors,
  control,
}) => {
  return (
    <div>
      {label && (
        <Label className="mb-4 block text-base font-semibold">
          {label}
          {required && (
            <span className="required">
              * <span className="sr-only">(required)</span>
            </span>
          )}
        </Label>
      )}
      <Controller
        control={control}
        defaultValue={defaultValue || []}
        name={name}
        render={({ field: { onChange, value } }) => {
          const selectedValues = Array.isArray(value) ? value : []

          const toggleValue = (optionIcon: string) => {
            const newValues = selectedValues.includes(optionIcon)
              ? selectedValues.filter((v) => v !== optionIcon)
              : [...selectedValues, optionIcon]
            onChange(newValues)
          }

          return (
            <div className="flex flex-wrap gap-x-2 gap-y-3">
              {options?.map((option) => {
                const IconComponent = getIcon(option.icon)

                return (
                  <Chip
                    key={option.icon}
                    size="choice"
                    selected={selectedValues.includes(option.icon)}
                    icon={IconComponent ? <IconComponent aria-hidden className="size-3.5" /> : null}
                    onClick={() => toggleValue(option.icon)}
                  >
                    {option.label}
                  </Chip>
                )
              })}
            </div>
          )
        }}
        rules={{ required: required ?? false }}
      />
      {errors[name] && <Error name={name} />}
    </div>
  )
}
