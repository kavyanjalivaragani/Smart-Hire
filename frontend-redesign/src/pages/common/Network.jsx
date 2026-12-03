import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
  discoverPeople,
  getConnections,
  sendConnectionRequest,
  respondConnectionRequest,
} from '../../api/connection.api';

import { openConnectionConversation } from '../../api/message.api';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../hooks/useAuth';

export default function Network() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const currentUserId = String(user?._id || user?.id || '');
  const messagesPath =
    user?.role === 'recruiter' ? '/recruiter/messages' : '/candidate/messages';

  const [people, setPeople] = useState([]);
  const [connections, setConnections] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async (search = q) => {
    try {
      const [peopleResponse, connectionsResponse] = await Promise.all([
        discoverPeople({ q: search }),
        getConnections(),
      ]);

      setPeople(peopleResponse.data.data || []);
      setConnections(connectionsResponse.data.data || []);
    } catch (error) {
      toast.error('Could not load network');
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const request = async (id) => {
    setBusyId(id);
    try {
      await sendConnectionRequest(id);
      toast.success('Connection request sent');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Request failed');
    } finally {
      setBusyId(null);
    }
  };

  const respond = async (id, action) => {
    setBusyId(id);
    try {
      await respondConnectionRequest(id, action);
      toast.success(
        action === 'accept'
          ? 'Connection accepted'
          : 'Request declined'
      );
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update request');
    } finally {
      setBusyId(null);
    }
  };

  const openChat = async (recipientId) => {
    setBusyId(recipientId);
    try {
      const response = await openConnectionConversation(recipientId);
      const conversation = response.data.data;

      navigate(messagesPath, {
        state: { conversationId: conversation._id },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not open conversation'
      );
    } finally {
      setBusyId(null);
    }
  };

  const incoming = connections.filter(
    (connection) =>
      String(connection.recipient?._id) === currentUserId &&
      connection.status === 'pending'
  );

  const accepted = connections.filter(
    (connection) => connection.status === 'accepted'
  );

  const getOtherUser = (connection) =>
    String(connection.requester?._id) === currentUserId
      ? connection.recipient
      : connection.requester;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl">
          Professional Network
        </h1>
        <p className="text-slate-500 mt-1">
          Discover candidates and recruiters. Connect before starting
          professional conversations.
        </p>
      </div>

      <section className="card">
        <h2 className="font-semibold mb-3">
          Incoming requests ({incoming.length})
        </h2>

        {incoming.length === 0 ? (
          <p className="text-sm text-slate-500">No pending requests.</p>
        ) : (
          incoming.map((connection) => (
            <div
              key={connection._id}
              className="flex justify-between items-center gap-3 border-b py-3"
            >
              <div>
                <p className="font-medium">{connection.requester?.name}</p>
                <p className="text-xs text-slate-500">
                  {connection.requester?.role}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  className="btn-primary"
                  disabled={busyId === connection._id}
                  onClick={() => respond(connection._id, 'accept')}
                >
                  Accept
                </button>
                <button
                  className="btn-secondary"
                  disabled={busyId === connection._id}
                  onClick={() => respond(connection._id, 'decline')}
                >
                  Decline
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="card">
        <h2 className="font-semibold mb-3">
          Your connections ({accepted.length})
        </h2>

        {accepted.length === 0 ? (
          <p className="text-sm text-slate-500">No connections yet.</p>
        ) : (
          accepted.map((connection) => {
            const otherUser = getOtherUser(connection);

            return (
              <div
                key={connection._id}
                className="flex justify-between items-center gap-3 border-b py-3"
              >
                <div>
                  <p className="font-medium">{otherUser?.name || 'User'}</p>
                  <p className="text-xs text-slate-500">
                    {otherUser?.role} · Connected
                  </p>
                </div>

                <button
                  className="btn-primary"
                  disabled={busyId === String(otherUser?._id)}
                  onClick={() => openChat(otherUser?._id)}
                >
                  {busyId === String(otherUser?._id) ? 'Opening...' : 'Chat'}
                </button>
              </div>
            );
          })
        )}
      </section>

      <section>
        <div className="flex gap-2 mb-4">
          <input
            className="input-field flex-1"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') load(q);
            }}
            placeholder="Search people by name or email"
          />
          <button className="btn-primary" onClick={() => load(q)}>
            Search
          </button>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {people.map((person) => (
              <article className="card" key={person.id}>
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">{person.name}</p>
                    <p className="text-xs text-slate-500">
                      {person.role} · {person.email}
                    </p>
                  </div>

                  {person.connection ? (
                    <span className="text-xs text-slate-500 capitalize">
                      {person.connection.status === 'pending'
                        ? person.connection.mine
                          ? 'Request sent'
                          : 'Request received'
                        : person.connection.status}
                    </span>
                  ) : (
                    <button
                      className="btn-primary"
                      disabled={busyId === person.id}
                      onClick={() => request(person.id)}
                    >
                      Connect
                    </button>
                  )}
                </div>

                {person.profile && (
                  <>
                    {person.profile.careerGoal && (
                      <p className="text-sm mt-2">
                        {person.profile.careerGoal}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 mt-1">
                      {(person.profile.skills || []).join(', ')}
                    </p>
                  </>
                )}
              </article>
            ))}

            {people.length === 0 && (
              <p className="text-sm text-slate-500">
                No people found.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
