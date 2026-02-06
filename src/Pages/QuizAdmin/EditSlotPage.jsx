import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaClock, FaCheckCircle } from 'react-icons/fa';
import LoadingSpinner from '../../Components/Common/LoadingSpinner';
import { API_CONFIG } from '../../common/config';

const EditSlotPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState('');
  const [schoolData, setSchoolData] = useState(null);
  const [currentSlot, setCurrentSlot] = useState(null);

  // Slot selection state
  const [examConfig, setExamConfig] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState(false);

  // Verify token on mount
  useEffect(() => {
    if (!token || !email) {
      setError('Invalid edit link. Please request a new one.');
      setVerifying(false);
      setLoading(false);
      return;
    }

    verifyToken();
  }, [token, email]);

  const verifyToken = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/school-verify-edit-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Invalid or expired link');
      }

      setSchoolData(result.school);
      setCurrentSlot(result.currentSlot);

      // Fetch exam config and dates
      await fetchExamConfigAndDates();

    } catch (err) {
      console.error('Token verification error:', err);
      setError(err.message || 'Failed to verify link. Please try again.');
    } finally {
      setVerifying(false);
      setLoading(false);
    }
  };

  const fetchExamConfigAndDates = async () => {
    try {
      const configRes = await fetch(`${API_CONFIG.BASE_URL}/api/exam-slot-information`);
      const configJson = await configRes.json();
      setExamConfig(configJson.data);

      const dates = generateValidExamDates(configJson.data);
      setAvailableDates(dates);
    } catch (err) {
      console.error('Error fetching exam config:', err);
      throw new Error('Failed to load exam dates');
    }
  };

  // Generate only valid future dates (at least 48 hours away)
  const generateValidExamDates = (config) => {
    if (!config) return [];

    const dates = [];
    const now = new Date();
    const minDate = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours from now
    
    let current = new Date(config.exam_start_date);
    const end = new Date(config.exam_end_date);

    while (current <= end) {
      if (current >= minDate) {
        const day = current.getDay();
        if (config.weekends_allowed || (day !== 0 && day !== 6)) {
          dates.push(new Date(current));
        }
      }
      current.setDate(current.getDate() + 1);
    }

    return dates;
  };

  const fetchSlotsForDate = async (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setLoading(true);

    try {
      const dateStr = date.toISOString().split('T')[0];
      const res = await fetch(`${API_CONFIG.BASE_URL}/api/exam-slots/${dateStr}`);
      const json = await res.json();

      if (json.data && json.data.length > 0) {
        // Filter out slots less than 48 hours away
        const now = new Date();
        const validSlots = json.data.filter(slot => {
          const slotDateTime = new Date(slot.exam_date);
          const [hour, min] = slot.slot_start_time.split(':').map(Number);
          slotDateTime.setHours(hour, min, 0, 0);
          const hoursUntilSlot = (slotDateTime - now) / (1000 * 60 * 60);
          return hoursUntilSlot >= 48;
        });

        setAvailableSlots(validSlots);
      } else {
        setAvailableSlots([]);
      }
    } catch (err) {
      console.error('Error fetching slots:', err);
      alert('Failed to load time slots');
    } finally {
      setLoading(false);
    }
  };

  const canBookSlot = (slot) => {
    const bookedCount = slot.students_count ?? 0;
    const remaining = examConfig.capacity_per_slot - bookedCount;
    return remaining >= schoolData.studentCount;
  };

  const handleUpdateSlot = async () => {
    if (!selectedSlot) {
      alert('Please select a time slot');
      return;
    }

    if (selectedSlot.document_id === currentSlot.documentId) {
      alert('You have selected the same slot. Please choose a different slot.');
      return;
    }

    setUpdating(true);

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/school-update-slot`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          token,
          newSlotDocumentId: selectedSlot.document_id
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to update slot');
      }

      setSuccess(true);

    } catch (err) {
      console.error('Update error:', err);
      alert(err.message || 'Failed to update slot. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  if (verifying) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ textAlign: 'center', maxWidth: '500px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>❌</div>
          <h1 style={{ color: '#d20640', marginBottom: '15px' }}>Link Invalid or Expired</h1>
          <p style={{ color: '#666', fontSize: '18px', marginBottom: '30px' }}>{error}</p>
          <button
            onClick={() => navigate('/quiz')}
            style={{
              padding: '14px 30px',
              background: '#d20640',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Go to Quiz Page
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ textAlign: 'center', maxWidth: '600px' }}>
          <FaCheckCircle style={{ fontSize: '80px', color: '#28a745', marginBottom: '20px' }} />
          <h1 style={{ color: '#28a745', marginBottom: '15px' }}>Slot Updated Successfully!</h1>
          <p style={{ color: '#666', fontSize: '18px', marginBottom: '30px' }}>
            Your exam slot has been updated. A confirmation email has been sent to <strong>{email}</strong>.
          </p>

          <div style={{
            background: '#d1ecf1',
            border: '1px solid #bee5eb',
            borderRadius: '10px',
            padding: '20px',
            marginBottom: '30px',
            textAlign: 'left'
          }}>
            <h3 style={{ color: '#0c5460', marginTop: 0 }}>📌 Important:</h3>
            <ul style={{ color: '#0c5460', paddingLeft: '20px', margin: '10px 0' }}>
              <li>You have used your one-time edit allowance</li>
              <li>No further slot changes are possible</li>
              <li>Student login credentials remain the same</li>
              <li>Please note the new date and time</li>
            </ul>
          </div>

          <button
            onClick={() => navigate('/quiz')}
            style={{
              padding: '14px 30px',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Back to Quiz Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '40px 20px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
          <h1 style={{ color: '#d20640', marginBottom: '10px', textAlign: 'center' }}>Edit Your Exam Slot</h1>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
            Welcome, <strong>{schoolData?.name}</strong>
          </p>

          {/* Current Slot */}
          <div style={{
            background: '#fff3cd',
            border: '2px solid #ffc107',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '30px'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#856404' }}>📅 Current Slot</h3>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div>
                <strong>Date:</strong> {new Date(currentSlot?.examDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div>
                <strong>Time:</strong> {currentSlot?.slotStartTime?.slice(0, 5)} - {currentSlot?.slotEndTime?.slice(0, 5)}
              </div>
              <div>
                <strong>Students:</strong> {schoolData?.studentCount}
              </div>
            </div>
          </div>

          {/* Select New Date */}
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#333' }}>
              <FaCalendarAlt /> Select New Date
            </h3>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
              Only dates at least 48 hours away are available
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
              {availableDates.map((date, idx) => (
                <button
                  key={idx}
                  onClick={() => fetchSlotsForDate(date)}
                  style={{
                    padding: '12px',
                    border: selectedDate?.toDateString() === date.toDateString() ? '2px solid #d20640' : '1px solid #ddd',
                    background: selectedDate?.toDateString() === date.toDateString() ? '#ffe6ec' : 'white',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: selectedDate?.toDateString() === date.toDateString() ? '600' : '400'
                  }}
                >
                  {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </button>
              ))}
            </div>

            {availableDates.length === 0 && (
              <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
                No dates available for editing (all dates are within 48 hours or have passed)
              </p>
            )}
          </div>

          {/* Select New Time Slot */}
          {selectedDate && (
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#333' }}>
                <FaClock /> Select New Time Slot
              </h3>
              {loading ? (
                <p>Loading slots...</p>
              ) : availableSlots.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
                  No slots available for this date
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {availableSlots.map((slot) => {
                    const bookedCount = slot.students_count ?? 0;
                    const remaining = examConfig.capacity_per_slot - bookedCount;
                    const canBook = canBookSlot(slot);

                    return (
                      <div
                        key={slot.id}
                        onClick={() => canBook && setSelectedSlot(slot)}
                        style={{
                          padding: '15px',
                          border: selectedSlot?.id === slot.id ? '2px solid #28a745' : '1px solid #ddd',
                          background: !canBook ? '#f5f5f5' : (selectedSlot?.id === slot.id ? '#d4edda' : 'white'),
                          borderRadius: '10px',
                          cursor: canBook ? 'pointer' : 'not-allowed',
                          opacity: canBook ? 1 : 0.6
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                          <div>
                            <strong>{slot.slot_start_time.slice(0, 5)} - {slot.slot_end_time.slice(0, 5)}</strong>
                            <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>
                              Available: {remaining} / {examConfig.capacity_per_slot} slots
                            </p>
                          </div>
                          {!canBook && (
                            <span style={{ color: '#dc3545', fontSize: '12px', fontWeight: 'bold' }}>
                              Insufficient space
                            </span>
                          )}
                          {canBook && selectedSlot?.id === slot.id && (
                            <span style={{ color: '#28a745', fontSize: '12px', fontWeight: 'bold' }}>
                              ✓ Selected
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Confirm Button */}
          <button
            onClick={handleUpdateSlot}
            disabled={!selectedSlot || updating}
            style={{
              width: '100%',
              padding: '16px',
              background: selectedSlot && !updating ? '#28a745' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '18px',
              fontWeight: '700',
              cursor: selectedSlot && !updating ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s ease'
            }}
          >
            {updating ? 'Updating...' : 'Confirm Slot Change'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: '#999', marginTop: '15px' }}>
            ⚠️ After confirming, you cannot make any further changes
          </p>
        </div>
      </div>
    </div>
  );
};

export default EditSlotPage;