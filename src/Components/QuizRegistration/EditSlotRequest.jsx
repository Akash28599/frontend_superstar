import { useState } from 'react';
import { API_CONFIG } from '../../common/config';

const EditSlotRequest = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/school-edit-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Request failed');
      }

      setSuccess(true);
    } catch (err) {
      console.error('Edit request error:', err);
      setError(err.message || 'Failed to send edit link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-8 relative animate-popIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold transition-colors"
          aria-label="Close"
        >
          ×
        </button>

        {!success ? (
          <>
            <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-kelloggs-gold text-2xl mb-4">
              📝
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-2 text-center">
              Edit Your Exam Slot
            </h2>
            <p className="text-gray-600 text-sm md:text-base mb-4 text-center">
              Enter your registered school email to receive a secure link to edit your exam slot.
            </p>

            <div className="bg-gray-50 border-l-4 border-kelloggs-red p-4 rounded mb-6 text-sm">
              <h4 className="font-semibold mb-2 text-gray-800">📌 Important Information:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>You can only edit your slot <strong>once</strong></li>
                <li>Editing is not allowed within <strong>48 hours</strong> of the exam</li>
                <li>The edit link is valid for <strong>1 hour</strong></li>
                <li>After editing, no further changes are possible</li>
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-100 border border-red-300 text-red-700 p-3 rounded text-center text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-700 mb-1 text-sm md:text-base">
                  School Email Address
                </label>
                <input
                  type="email"
                  placeholder="school@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-kelloggs-red text-sm md:text-base disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                />
                <p className="text-gray-500 text-xs mt-1">
                  Use the same email you provided during registration
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white bg-kelloggs-red hover:opacity-90 transition-opacity text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Send Edit Link'}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-green-100 text-3xl mb-4">
              ✅
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-3 text-center">
              Request Submitted!
            </h2>
            <p className="text-gray-600 text-sm md:text-base mb-6 text-center leading-relaxed">
              If <strong>{email}</strong> is registered with us, you will receive an edit link shortly.
            </p>

            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-4 text-sm">
              <h4 className="font-semibold mb-2 text-green-800">📧 What happens next?</h4>
              <ol className="list-decimal list-outside pl-8 flex items-start flex-col space-y-1.5 text-green-900 ">
                <li>Check your inbox in the next few minutes</li>
                <li>Click the edit link (valid for 1 hour only)</li>
                <li>Select your new exam slot</li>
                <li>Confirm the changes</li>
              </ol>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-6 text-sm">
              <h4 className="font-semibold mb-2 text-blue-800">💡 No email received?</h4>
              <ul className="space-y-1.5 text-blue-900 text-left">
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Check your <strong>spam/junk folder</strong></span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Wait <strong>2-3 minutes</strong> for email delivery</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Verify you entered the <strong>exact email</strong> used during registration</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>If no email arrives, the address may not be registered in our system</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl font-bold text-kelloggs-red border-2 border-kelloggs-red hover:bg-kelloggs-red hover:text-white transition-colors text-sm md:text-base"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default EditSlotRequest;