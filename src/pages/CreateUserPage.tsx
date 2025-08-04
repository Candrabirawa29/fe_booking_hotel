// src/pages/CreateUserPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { ApiResponse, ErrorDetail } from '../types/api';
import type { User } from '../types/user';

// Tipe untuk Role dari API
interface Role {
  id: number;
  name: string;
}

const CreateUserPage: React.FC = () => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [passwordConfirmation, setPasswordConfirmation] = useState<string>('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]); // Untuk role yang dipilih
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]); // Daftar role dari API

  const [loading, setLoading] = useState<boolean>(false);
  const [rolesLoading, setRolesLoading] = useState<boolean>(true);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ErrorDetail[]>([]);

  const navigate = useNavigate();

  // Fetch available roles from API
  useEffect(() => {
    const fetchRoles = async () => {
      setRolesLoading(true);
      try {
        const response = await api.get<ApiResponse<Role[]>>('/roles');
        if (response.data.status === 200 && response.data.data) {
          setAvailableRoles(response.data.data);
        } else {
          setGeneralError(response.data.error || 'Failed to fetch roles.');
        }
      } catch (err: any) {
        console.error('Error fetching roles:', err);
        if (err.response && err.response.data) {
          const apiError: ApiResponse<null> = err.response.data;
          setGeneralError(apiError.message || apiError.error || 'An error occurred while fetching roles.');
        } else {
          setGeneralError('Network error while fetching roles.');
        }
      } finally {
        setRolesLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const options = e.target.options;
    const value: string[] = [];
    for (let i = 0, l = options.length; i < l; i++) {
      if (options[i].selected) {
        value.push(options[i].value);
      }
    }
    setSelectedRoles(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setGeneralError(null);
    setValidationErrors([]);

    try {
      const response = await api.post<ApiResponse<User>>('/users', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation, // Sesuaikan dengan field 'confirmed' Laravel
        roles: selectedRoles, // Kirim array nama role
      });

      if (response.data.status === 201 && response.data.data) {
        alert(response.data.message || `User '${response.data.data.name}' created successfully!`);
        navigate('/admin/users'); // Redirect ke halaman manage users
      } else {
        setGeneralError(response.data.message || response.data.error || 'Failed to create user: Unknown reason.');
        console.log(response.data);
        
      }
    } catch (error: any) {
      console.error('Create User Error:', error);
      if (error.response && error.response.data) {
        const apiError: ApiResponse<null> = error.response.data;
        setGeneralError(apiError.message || apiError.error || 'An unexpected error occurred.');

        if (apiError.errors && Array.isArray(apiError.errors)) {
          setValidationErrors(apiError.errors);
        }
      } else {
        setGeneralError('Network error or server unreachable. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getValidationError = (field: string) => {
    const error = validationErrors.find(e => e.field === field);
    return error ? error.message : null;
  };

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2>Create New User</h2>
      <form onSubmit={handleSubmit}>
        {generalError && <p style={{ color: 'red', textAlign: 'center' }}>{generalError}</p>}

        <div style={formGroupStyle}>
          <label htmlFor="name" style={labelStyle}>Name:</label>
          <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
          {getValidationError('name') && <p style={errorTextStyle}>{getValidationError('name')}</p>}
        </div>

        <div style={formGroupStyle}>
          <label htmlFor="email" style={labelStyle}>Email:</label>
          <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
          {getValidationError('email') && <p style={errorTextStyle}>{getValidationError('email')}</p>}
        </div>

        <div style={formGroupStyle}>
          <label htmlFor="password" style={labelStyle}>Password:</label>
          <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={inputStyle} />
          {getValidationError('password') && <p style={errorTextStyle}>{getValidationError('password')}</p>}
        </div>

        <div style={formGroupStyle}>
          <label htmlFor="passwordConfirmation" style={labelStyle}>Confirm Password:</label>
          <input type="password" id="passwordConfirmation" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} required style={inputStyle} />
          {getValidationError('password_confirmation') && <p style={errorTextStyle}>{getValidationError('password_confirmation')}</p>}
        </div>

        <div style={formGroupStyle}>
          <label htmlFor="roles" style={labelStyle}>Roles:</label>
          {rolesLoading ? (
            <p>Loading roles...</p>
          ) : (
            <select
              id="roles"
              multiple // Allow multiple selections
              value={selectedRoles}
              onChange={handleRoleChange}
              style={{ ...inputStyle, height: 'auto', minHeight: '80px' }} // Sesuaikan tinggi untuk multiple select
            >
              {availableRoles.map(role => (
                <option key={role.id} value={role.name}>
                  {role.name.charAt(0).toUpperCase() + role.name.slice(1)}
                </option>
              ))}
            </select>
          )}
          {getValidationError('roles') && <p style={errorTextStyle}>{getValidationError('roles')}</p>}
          {getValidationError('roles.0') && <p style={errorTextStyle}>One or more selected roles are invalid.</p>}
          <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>Hold Ctrl/Cmd to select multiple roles.</small>
        </div>

        <button
          type="submit"
          disabled={loading || rolesLoading}
          style={{
            ...buttonStyle,
            backgroundColor: '#28a745',
            cursor: (loading || rolesLoading) ? 'not-allowed' : 'pointer',
            opacity: (loading || rolesLoading) ? 0.7 : 1,
          }}
        >
          {loading ? 'Creating User...' : 'Create User'}
        </button>
      </form>
    </div>
  );
};

// Inline Styles (bisa dipindahkan ke file CSS atau CSS Modules)
const formGroupStyle: React.CSSProperties = {
  marginBottom: '15px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '5px',
  fontWeight: 'bold',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px',
  boxSizing: 'border-box',
  border: '1px solid #ddd',
  borderRadius: '4px',
};

const errorTextStyle: React.CSSProperties = {
  color: 'red',
  fontSize: '0.8em',
  marginTop: '5px',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 15px',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '1em',
};

export default CreateUserPage;