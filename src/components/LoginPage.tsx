import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Input } from './Input';
import { Button } from './Button';
import { Package } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await signIn(companyName, email, password);
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (!hasUpperCase) {
      setError('Password must contain at least one uppercase letter');
      return;
    }

    if (!hasLowerCase) {
      setError('Password must contain at least one lowercase letter');
      return;
    }

    if (!hasNumber) {
      setError('Password must contain at least one number');
      return;
    }

    if (!hasSpecialChar) {
      setError('Password must contain at least one special character (!@#$%^&*()_+-=[]{};\':"\\|,.<>/?)');
      return;
    }

    setLoading(true);

    try {
      const isSuperAdmin = fullName.toLowerCase() === 'wayne rosa' || fullName.toLowerCase() === 'robert goulter';

      let companyId: string;
      let isCompanyAdmin = false;

      if (isSuperAdmin) {
        const { data: superAdminCompany } = await supabase
          .from('companies')
          .select('id')
          .eq('company_type', 'super_admin')
          .maybeSingle();

        if (!superAdminCompany) {
          throw new Error('Super admin company not found. Please contact system administrator.');
        }

        companyId = superAdminCompany.id;
        isCompanyAdmin = true;
      } else {
        const { data: company } = await supabase
          .from('companies')
          .select('id, company_type')
          .eq('company_name', companyName)
          .maybeSingle();

        if (!company) {
          throw new Error('Company not found. Please check the company name or contact your administrator.');
        }

        companyId = company.id;
      }

      const { data: authUser, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: undefined,
        },
      });

      if (authError) {
        console.error('Auth signup error:', authError);
        throw authError;
      }

      if (!authUser.user) {
        console.error('No user returned from signup');
        throw new Error('Failed to create user account');
      }

      console.log('User created:', authUser.user.id, authUser.user.email);

      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: authUser.user.id,
          company_id: companyId,
          full_name: fullName,
          email: email,
          is_company_admin: isCompanyAdmin,
          password_set: true,
        });

      if (userError) {
        console.error('User insert error:', userError);
        throw userError;
      }

      console.log('User record created successfully');

      setSuccess('Account created successfully! You can now sign in.');
      setMode('login');
      if (isSuperAdmin) {
        setCompanyName("WayNueng Media Limited");
      } else {
        setCompanyName(companyName);
      }
      setEmail(email);
      setPassword('');
      setConfirmPassword('');
      setFullName('');
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-center mb-8">
          <Package className="h-12 w-12 text-[#00ABE4] mr-3" />
          <div>
            <h1 className="text-2xl font-heading font-bold text-gray-900">R&W Hardwarelane</h1>
            <p className="text-sm text-gray-600">Hardware Cataloging System</p>
          </div>
        </div>

        <div className="flex space-x-2 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              mode === 'login'
                ? 'bg-[#00ABE4] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              mode === 'signup'
                ? 'bg-[#00ABE4] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <Input
              label="Company Name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Enter your company name"
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@company.com"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg text-sm">
                {success}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-6">
            <Input
              label="Company Name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Enter your company name"
              required
            />

            <Input
              label="Full Name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@company.com"
              required
            />

            <div>
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                required
                minLength={8}
              />
              <p className="mt-1 text-xs text-gray-600">
                Must be 8+ characters with uppercase, lowercase, number, and special character
              </p>
            </div>

            <Input
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              required
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Your company must already be set up by a super admin. Contact your administrator if your company is not yet registered.
              </p>
            </div>
          </form>
        )}

        {mode === 'login' && (
          <p className="mt-6 text-center text-sm text-gray-600">
            First time signing in? You'll be prompted to set a password.
          </p>
        )}
      </div>
    </div>
  );
}
