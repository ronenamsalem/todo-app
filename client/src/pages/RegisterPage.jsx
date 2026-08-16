import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { styles } from '../styles';

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.authContainer}>
      <form onSubmit={handleSubmit} style={styles.authForm}>
        <h1 style={styles.authTitle}>הרשמה ✍️</h1>
        {error && <p style={styles.authError}>{error}</p>}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="אימייל"
          style={styles.input}
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="סיסמה (לפחות 6 תווים)"
          style={styles.input}
          required
          minLength={6}
        />
        <button type="submit" style={styles.addButton} disabled={loading}>
          {loading ? 'נרשם...' : 'הירשם'}
        </button>
        <p style={styles.authSwitch}>
          כבר יש לך חשבון? <Link to="/login">להתחברות</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;
