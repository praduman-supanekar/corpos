import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const BookingFlow = () => {
  const { id: salonId } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State
  const [selectedServices, setSelectedServices] = useState([]);
  // Maps serviceId to staffId (or 'ANY')
  const [serviceStaffMap, setServiceStaffMap] = useState({});
  const [date, setDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salonRes, servicesRes, staffRes] = await Promise.all([
          api.get(`/salons/${salonId}`),
          api.get(`/services/salon/${salonId}`),
          api.get(`/staff/salon/${salonId}`)
        ]);
        setSalon(salonRes.data.data.salon);
        setServices(servicesRes.data.data.services);
        setStaff(staffRes.data.data.staff);
      } catch (error) {
      console.error(error);
        setError(err.response?.data?.message || 'Failed to load booking data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [salonId]);

  // Derived state
  const groupedServices = useMemo(() => {
    if (!services || services.length === 0) return [];
    const groups = {};
    services.forEach(service => {
      const catId = service.category?.id || 'uncategorized';
      const catName = service.category?.name || 'Other Services';
      if (!groups[catId]) {
        groups[catId] = { id: catId, name: catName, services: [] };
      }
      groups[catId].services.push(service);
    });
    return Object.values(groups);
  }, [services]);

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  // Handlers
  const handleServiceToggle = (service) => {
    setSelectedServices(prev => {
      const isSelected = prev.find(s => s.id === service.id);
      if (isSelected) {
        // Remove from staff map too
        const newMap = { ...serviceStaffMap };
        delete newMap[service.id];
        setServiceStaffMap(newMap);
        return prev.filter(s => s.id !== service.id);
      }
      return [...prev, service];
    });
  };

  const handleStaffSelect = (serviceId, staffId) => {
    setServiceStaffMap(prev => ({ ...prev, [serviceId]: staffId }));
  };

  const handleDateChange = (e) => {
    setDate(e.target.value);
    setSelectedTime('');
    setError(null);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        salonId,
        date,
        time: selectedTime,
        services: selectedServices.map(s => ({
          serviceId: s.id,
          staffId: serviceStaffMap[s.id] || 'ANY'
        }))
      };
      
      const res = await api.post('/bookings', payload);
      const bookingId = res.data.data.booking.id;
      
      navigate(`/payment/${bookingId}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create booking.');
      setSubmitting(false);
    }
  };

  const isStepValid = () => {
    if (step === 1) return selectedServices.length > 0;
    if (step === 2) {
      // Must have selected a staff (or ANY) for every selected service
      return selectedServices.every(s => !!serviceStaffMap[s.id]);
    }
    if (step === 3) return !!date && !!selectedTime;
    return true;
  };

  const handleContinue = () => {
    if (step === 3) {
      const isSunday = new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const timeInMinutes = hours * 60 + minutes;
      
      let isValid = true;
      let errMsg = '';
      if (isSunday) {
        if (timeInMinutes < 10 * 60 || timeInMinutes >= 18 * 60) {
          isValid = false;
          errMsg = 'Please select a time between 10:00 AM and 6:00 PM for Sunday appointments.';
        }
      } else {
        if (timeInMinutes < 9 * 60 || timeInMinutes >= 20 * 60) {
          isValid = false;
          errMsg = 'Please select a time between 9:00 AM and 8:00 PM.';
        }
      }
      
      if (!isValid) {
        setError(errMsg);
        return;
      }
      setError(null);
    }
    if (step === 4) {
      handleConfirm();
    } else {
      setStep(s => Math.min(4, s + 1));
    }
  };

  // Helper to generate the timeline purely for visual summary in Step 4
  const generateSummaryTimeline = () => {
    if (!date || !selectedTime) return [];
    const timeline = [];
    let [hours, mins] = selectedTime.split(':').map(Number);
    let current = new Date(2000, 0, 1, hours, mins, 0);

    selectedServices.forEach(s => {
      const startStr = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      current = new Date(current.getTime() + s.duration * 60000);
      const endStr = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const stId = serviceStaffMap[s.id];
      const assignedName = stId === 'ANY' ? 'Anyone Available' : (staff.find(st => st.id === stId)?.name || 'Unknown');
      
      timeline.push({
        id: s.id,
        name: s.name,
        price: s.price,
        duration: s.duration,
        timeRange: `${startStr} - ${endStr}`,
        staffName: assignedName
      });
      
      current = new Date(current.getTime() + 15 * 60000); // 15 min buffer
    });
    
    return timeline;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-8 bg-surface-container rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="font-headline-lg text-headline-sm text-on-surface mb-1">Book Appointment</h1>
          <p className="font-body-md text-on-surface-variant">{salon?.name}</p>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`w-12 h-2 rounded-full ${i <= step ? 'bg-primary' : 'bg-surface-variant'}`} />
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-error/10 text-error rounded-xl font-body-md border border-error/20 flex items-start gap-3">
          <span className="material-symbols-outlined mt-0.5">error</span>
          <p>{error}</p>
        </div>
      )}

      <div className="bg-surface rounded-2xl p-6 md:p-8 shadow-sm border border-outline-variant">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-6">Select Services</h2>
            {groupedServices.map(category => (
              <div key={category.id} className="mb-6 border border-outline-variant rounded-xl overflow-hidden">
                <div className="bg-surface-container px-4 py-3 font-label-lg text-on-surface uppercase tracking-wider text-sm border-b border-outline-variant">
                  {category.name}
                </div>
                <div className="divide-y divide-outline-variant">
                  {category.services.map(service => {
                    const isSelected = selectedServices.some(s => s.id === service.id);
                    return (
                      <label key={service.id} className={`flex items-center gap-4 p-4 cursor-pointer hover:bg-surface-container-low transition-colors ${isSelected ? 'bg-primary/5' : ''}`}>
                        <div className="flex-shrink-0 pt-1">
                          <input 
                            type="checkbox" 
                            checked={isSelected}
                            onChange={() => handleServiceToggle(service)}
                            className="w-5 h-5 text-primary rounded border-outline-variant focus:ring-primary accent-primary"
                          />
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-title-md text-on-surface">{service.name}</h4>
                          <p className="font-body-sm text-on-surface-variant mt-1">{service.description}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-title-md text-primary">₹{service.price}</p>
                          <p className="font-label-sm text-on-surface-variant mt-1">{service.duration} mins</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-2">Select Professionals</h2>
            <p className="font-body-md text-on-surface-variant mb-6">Assign a specific professional for each service, or choose "Anyone Available" to let us find the best fit.</p>
            
            <div className="space-y-6">
              {selectedServices.map(service => {
                const capableStaff = staff.filter(st => st.serviceIds.includes(service.id));
                const selectedStId = serviceStaffMap[service.id];
                
                return (
                  <div key={service.id} className="border border-outline-variant rounded-xl p-4">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-outline-variant/50">
                      <h4 className="font-title-md text-on-surface">{service.name}</h4>
                      <span className="font-label-sm text-on-surface-variant bg-surface-container px-2 py-1 rounded">{service.duration} mins</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-surface-container-low transition-colors ${selectedStId === 'ANY' ? 'border-primary bg-primary/5' : 'border-outline-variant'}`}>
                        <input 
                          type="radio" 
                          name={`staff-${service.id}`}
                          checked={selectedStId === 'ANY'}
                          onChange={() => handleStaffSelect(service.id, 'ANY')}
                          className="w-4 h-4 text-primary focus:ring-primary accent-primary" 
                        />
                        <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-primary font-bold text-xs">ANY</div>
                        <span className="font-title-sm text-on-surface">Anyone Available</span>
                      </label>

                      {capableStaff.map(st => (
                        <label key={st.id} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-surface-container-low transition-colors ${selectedStId === st.id ? 'border-primary bg-primary/5' : 'border-outline-variant'}`}>
                          <input 
                            type="radio" 
                            name={`staff-${service.id}`}
                            checked={selectedStId === st.id}
                            onChange={() => handleStaffSelect(service.id, st.id)}
                            className="w-4 h-4 text-primary focus:ring-primary accent-primary" 
                          />
                          {st.imageUrl ? (
                            <img src={st.imageUrl} alt={st.name} className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                              {st.name.charAt(0)}
                            </div>
                          )}
                          <div className="flex-1 overflow-hidden">
                            <p className="font-title-sm text-on-surface truncate">{st.name}</p>
                            <p className="font-body-xs text-on-surface-variant truncate">{st.title}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-6">Select Date & Time</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block font-label-lg text-on-surface mb-2">Appointment Date</label>
                <input 
                  type="date" 
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={handleDateChange}
                  className="veloura-input w-full p-4"
                />
              </div>

              <div>
                <label className="block font-label-lg text-on-surface mb-2">Appointment Time</label>
                <input 
                  type="time" 
                  value={selectedTime}
                  min={salon?.openTime || "00:00"}
                  max={salon?.closeTime || "23:59"}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  disabled={!date}
                  className="w-full p-4 border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-body-lg text-on-surface bg-surface disabled:opacity-50 disabled:bg-surface-variant"
                />
                {!date ? (
                  <p className="font-body-xs text-on-surface-variant mt-3 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">info</span>
                    Please select a date first.
                  </p>
                ) : (
                  <p className="font-body-xs text-on-surface-variant mt-3 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">info</span>
                    Business Hours: {new Date(`${date}T12:00:00Z`).getUTCDay() === 0 ? '10:00 AM – 6:00 PM' : '9:00 AM – 8:00 PM'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-6">Review & Confirm</h2>
            
            <div className="bg-surface-container p-6 rounded-xl space-y-6">
              
              <div className="border-b border-outline-variant pb-6">
                <h4 className="font-label-md text-on-surface-variant text-sm uppercase mb-4 tracking-wider">Sequential Timeline</h4>
                <div className="relative pl-6 border-l-2 border-outline-variant space-y-6">
                  {generateSummaryTimeline().map((item, index) => (
                    <div key={item.id + index} className="relative">
                      <div className="absolute -left-[31px] top-1 w-4 h-4 bg-surface border-2 border-primary rounded-full"></div>
                      <div className="bg-surface p-4 rounded-xl shadow-sm border border-outline-variant/50">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-title-md text-on-surface">{item.name}</h5>
                          <span className="font-title-md text-primary">₹{item.price}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p className="text-on-surface-variant flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px]">schedule</span>
                            {item.timeRange}
                          </p>
                          <p className="text-on-surface-variant flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px]">person</span>
                            {item.staffName}
                          </p>
                        </div>
                      </div>
                      
                      {index < selectedServices.length - 1 && (
                        <div className="mt-4 flex items-center gap-2 text-on-surface-variant/70 text-[12px] font-medium tracking-wide">
                          <span className="material-symbols-outlined text-[14px]">coffee</span>
                          15 MINUTE STAFF BUFFER
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <h4 className="font-label-md text-on-surface-variant text-sm uppercase mb-1">Appointment Date</h4>
                  <p className="font-title-lg text-on-surface">{new Date(date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
                <div className="text-right">
                  <p className="font-label-md text-on-surface-variant text-sm uppercase mb-1">Total Due</p>
                  <p className="font-headline-md text-primary">${totalPrice}</p>
                </div>
              </div>
            </div>
            
            <p className="font-body-sm text-on-surface-variant text-center">By confirming, you agree to the cancellation policy which requires 24 hours notice.</p>
          </div>
        )}

        <div className="mt-10 pt-6 border-t border-outline-variant flex justify-between items-center">
          {step > 1 ? (
            <button 
              onClick={() => setStep(s => s - 1)}
              className="px-6 py-3 font-label-lg text-primary hover:bg-primary/10 rounded-full transition-colors"
            >
              Back
            </button>
          ) : <div />}
          
          <button 
            onClick={() => {
              if (!isStepValid()) return;
              handleContinue();
            }}
            disabled={!isStepValid() || submitting}
            className="px-8 py-3 bg-primary text-on-primary font-label-lg rounded-full shadow-sm hover:shadow-md hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting ? 'Confirming...' : (step === 4 ? 'Confirm Booking' : 'Continue')}
            {!submitting && step < 4 && <span className="material-symbols-outlined">arrow_forward</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingFlow;
