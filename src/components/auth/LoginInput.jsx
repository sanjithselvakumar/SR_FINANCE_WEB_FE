import React from "react";

const LoginInput = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  leftIcon: LeftIcon,
  rightAction,
  required = true,
  autoComplete
}) => {
  return (
    <div className="sr-form-group">
      {label && (
        <label htmlFor={id} className="sr-input-label">
          {label}
        </label>
      )}
      <div className="sr-input-wrapper">
        {LeftIcon && (
          <div className="sr-input-icon-left">
            <LeftIcon size={18} />
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="sr-input-field"
        />
        {rightAction && (
          <div className="sr-input-icon-right">
            {rightAction}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginInput;
