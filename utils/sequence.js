import Counter from '../modules/schemas/Counter.js';

/**
 * Gets the next sequence number for a given entity.
 * @param {string} entityName - The name of the entity (e.g., 'Species', 'Pet').
 * @returns {Promise<number>} - The next sequence number.
 */
export const getNextSequence = async (entityName) => {
    const sequenceDocument = await Counter.findOneAndUpdate(
        { id: entityName },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );
    return sequenceDocument.seq;
};
