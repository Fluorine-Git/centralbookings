import { useState, useEffect } from 'react'
import "./Form.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const INITIAL_VALUES = {
    organizer: '',
    activity_name: '',
    description: '',
    expected_participants: '',
    schedule_date: '',
    start_time: '',
    end_time: '',
    location: ''
};

function Form() {
    
    const [values, setValues] = useState(INITIAL_VALUES);
    const [organizers, setOrganizers] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);

    useEffect(() => {
        let isMounted = true;

        async function fetchDropdownOptions() {
            try {
                const [orgRes, locRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/organizers`),
                    fetch(`${API_BASE_URL}/api/locations`)
                ]);

                if (!orgRes.ok || !locRes.ok) {
                    throw new Error('Failed to load organizers or locations');
                }

                const [orgData, locData] = await Promise.all([
                    orgRes.json(),
                    locRes.json()
                ]);

                if (isMounted) {
                    setOrganizers(orgData);
                    setLocations(locData);
                }
            } catch (err) {
                console.error('Error loading form options: ', err);
                if (isMounted) {
                    setErrorMessage('Could not load organizers or locations from the server.');
                }
            } finally {
                if (isMounted) {
                    setLoadingOptions(false);
                }
            }
        }

        fetchDropdownOptions();
        return () => {
            isMounted = false;
        };
    }, []);

    const handleChanges = (e) => {
        const { name, value } = e.target;
        setValues((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    {/* Add code here to connect data to backend */}
    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true);
        setStatusMessage(null);
        setErrorMessage(null);
        // console.log(values)

        if (values.end_time <= values.start_time) {
            setErrorMessage('End time must be later than start time.');
            setSubmitting(false);
            return;
        }

        const activityPayload = {
            organizer_id: values.organizer ? Number(values.organizer) : null,
            activity_title: values.activity_name.trim(),
            activity_description: values.description.trim(),
            expected_participants: values.expected_participants === '' ? 0 : Number(values.expected_participants),
        };

        try {
            const activityRes = await fetch(`${API_BASE_URL}/api/activities`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(activityPayload)
            });

            const activityData = await activityRes.json();

            if (!activityRes.ok) {
                setErrorMessage(activityData.error || 'Failed to create activity.');
                return;
            }

            const createdActivityId = Number(activityData.activity_id);
            const schedulePayload = {
                activity_id: createdActivityId,
                location_id: values.location ? Number(values.location) : null,
                schedule_date: values.schedule_date,
                start_time: values.start_time,
                end_time: values.end_time
            };

            const scheduleRes = await fetch(`${API_BASE_URL}/api/schedules`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(schedulePayload)
            });

            const scheduleData = await scheduleRes.json();

            if (!scheduleRes.ok) {
                setErrorMessage(
                    `Activity (${activityData.activity_id}) was created, but schedule failed: ${
                        scheduleData.error || 'Unknown error'
                    }`
                );
                return;
            }

            const formattedScheduleId =
                scheduleData.formatted_schedule_id ??
                scheduleData.schedule?.formatted_schedule_id ??
                scheduleData.schedule_id;

            setStatusMessage(
                `Activity (${activityData.activity_id}) and schedule (ID: ${formattedScheduleId}) created successfully.` // schedule
            );
            setValues(INITIAL_VALUES);
        } catch (err) {
            console.error('Error submitting form: ', err);
            setErrorMessage('Could not reach the server.');
        } finally {
            setSubmitting(false);
        }
    };

    const ResetFunc = () => {
        setValues(INITIAL_VALUES);
        setStatusMessage(null);
        setErrorMessage(null);
    }

    return (
        <div className='layout'>
            <header className='header'>
                <h1>Central Bookings</h1>
                <h1>Activity Creation</h1>
            </header>
            <div className='sidebar'></div>

            <div className="form">
                <h1>Activity Creation Form</h1>

                {statusMessage && <p className='form-success'>{statusMessage}</p>}
                {errorMessage && <p className='form-error'>{errorMessage}</p>}

                <form onSubmit={handleSubmit}>

                    {/* Hard coded options for the Organizer */}
                    <label htmlFor="organizer">Organizer</label>
                    <select
                        name="organizer"
                        id="organizer"
                        onChange={handleChanges}
                        required
                        disabled={loadingOptions}
                        value={values.organizer}
                    >
                        <option value="" disabled hidden>
                            {loadingOptions ? 'Loading organizers...' : 'Select an Organizer'}
                        </option>
                        {organizers.map((org) => (
                            <option key={org.organizer_id} value={org.organizer_id}>
                                {org.organizer_name}
                            </option>
                        ))}
                    </select>
                    
                    <label htmlFor="activity_name">Activity Name</label>
                    <input
                        type='text'
                        placeholder='Enter Activity Name'
                        name='activity_name'
                        onChange={handleChanges}
                        required
                        value={values.activity_name}
                    />

                    <label htmlFor="description">Activity Description</label>
                    <textarea
                        name='description'
                        id='description'
                        cols='30'
                        rows='10'
                        onChange={handleChanges}
                        required
                        value={values.description}
                        placeholder='Enter description'
                    />

                    <label htmlFor="expected_participants">Expected Participants*</label>
                    <input
                        type='number'
                        min='0'
                        placeholder='Enter # of expected participants'
                        name='expected_participants'
                        onChange={handleChanges}
                        required
                        value={values.expected_participants}
                    />

                    <label htmlFor="schedule_date">Date of the Event</label>
                    <input
                        type='date'
                        name='schedule_date'
                        onChange={handleChanges}
                        required
                        value={values.schedule_date}
                    />

                    <label htmlFor="start_time">Start Time of the Event</label>
                    <input
                        type='time'
                        name='start_time'
                        onChange={handleChanges}
                        required
                        value={values.start_time}
                    />

                    <label htmlFor="end_time">End Time of the Event</label>
                    <input
                        type='time'
                        name='end_time'
                        onChange={handleChanges}
                        required
                        value={values.end_time}
                    />

                    {/* Hard coded options for the Location */}
                    <label htmlFor="location">Location</label>
                    <select
                        name='location'
                        id='location'
                        onChange={handleChanges}
                        required
                        disabled={loadingOptions}
                        value={values.location}
                    >
                        <option value='' disabled hidden>
                            {loadingOptions ? 'Loading Locations...' : 'Select a Location'}
                        </option>
                        {locations.map((loc) => (
                            <option key={loc.location_id} value={loc.location_id}>
                                {loc.location_name}
                            </option>
                        ))}
                    </select>

                    <button type="button" className="form_button" onClick={ResetFunc} disabled={submitting}>
                        Reset
                    </button>
                    <button type="submit" className="form_button" disabled={submitting || loadingOptions}>
                        {submitting ? 'Submitting...' : 'Submit'}
                    </button>
                </form> 
            </div>
        </div>
    );
}

export default Form;