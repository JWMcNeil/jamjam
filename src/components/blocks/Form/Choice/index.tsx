import type { SelectField } from '@payloadcms/plugin-form-builder/types'
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

import React from 'react'

import { Error } from '../Error'

/** A select field shown as a row of radio buttons, for short lists where every option should be visible. */
export const Choice: React.FC<
  SelectField & {
    errors: Partial<FieldErrorsImpl>
    register: UseFormRegister<FieldValues>
  }
> = ({ name, defaultValue, errors, label, options, register, required }) => {
  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-semibold leading-none">
        {label}
        {required && (
          <span className="required">
            * <span className="sr-only">(required)</span>
          </span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              value={option.value}
              defaultChecked={option.value === defaultValue}
              className="peer sr-only"
              {...register(name, { required })}
            />
            <span className="flex min-h-11 items-center rounded-lg border border-border bg-card/50 px-4 text-sm text-text-secondary transition-colors hover:text-text-heading peer-checked:border-text-heading peer-checked:bg-text-heading peer-checked:font-medium peer-checked:text-page peer-checked:hover:text-page peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {errors[name] && <Error name={name} />}
    </fieldset>
  )
}
