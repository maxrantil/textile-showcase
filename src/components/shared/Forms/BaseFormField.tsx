// ABOUTME: Shared form field structure used by mobile and desktop variants via classPrefix
// ABOUTME: An error is announced (role="alert") and linked to its field via aria-invalid/aria-describedby
'use client'

import { forwardRef, ForwardedRef } from 'react'

interface BaseFormFieldProps {
  label: string
  type: 'text' | 'email' | 'textarea'
  value?: string
  onChange?: (value: string) => void
  required?: boolean
  error?: string
  placeholder?: string
  rows?: number
  classPrefix: 'mobile' | 'desktop'
  extraInputProps?: React.InputHTMLAttributes<HTMLInputElement>
  extraTextareaProps?: React.TextareaHTMLAttributes<HTMLTextAreaElement>
}

function BaseFormFieldComponent(
  props: BaseFormFieldProps,
  ref: ForwardedRef<HTMLInputElement | HTMLTextAreaElement>
) {
  const {
    label,
    type,
    value,
    onChange,
    required = false,
    error,
    placeholder = '',
    rows = 8,
    classPrefix,
    extraInputProps,
    extraTextareaProps,
  } = props

  const fieldId = `field-${label.toLowerCase().replace(/\s+/g, '-')}`
  const errorId = `${fieldId}-error`
  const errorProps = error
    ? { 'aria-invalid': true, 'aria-describedby': errorId }
    : {}

  return (
    <div className={`${classPrefix}-form-field`}>
      <label htmlFor={fieldId} className={`${classPrefix}-form-label`}>
        {label}
        {required && <span className="text-required"> *</span>}
      </label>

      {type === 'textarea' ? (
        <textarea
          ref={ref as React.Ref<HTMLTextAreaElement>}
          id={fieldId}
          className={`${classPrefix}-form-textarea ${error ? 'error' : ''}`}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={rows}
          {...errorProps}
          {...extraTextareaProps}
        />
      ) : (
        <input
          ref={ref as React.Ref<HTMLInputElement>}
          id={fieldId}
          type={type}
          className={`${classPrefix}-form-input ${error ? 'error' : ''}`}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          required={required}
          {...errorProps}
          {...extraInputProps}
        />
      )}

      {error && (
        <span id={errorId} className={`${classPrefix}-form-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

export const BaseFormField = forwardRef(BaseFormFieldComponent)
