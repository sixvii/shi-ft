import Job from '../models/Job.js';

export const createJob = async (req, res) => {
  try {
    const { name, hourlyRate, colorTag } = req.body;

    if (!name || !hourlyRate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const job = new Job({
      userId: req.user.userId,
      name,
      hourlyRate,
      colorTag: colorTag || '#FF5A3C',
    });

    await job.save();

    res.status(201).json({
      message: 'Job created successfully',
      job,
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
};

export const getJobs = async (req, res) => {
  try {
    console.log('getJobs called, req.user:', req.user);
    
    if (!req.user || !req.user.userId) {
      console.error('Authentication issue - userId not in req.user:', req.user);
      return res.status(401).json({ error: 'Not authenticated - userId missing' });
    }
    
    const jobs = await Job.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    console.log(`Found ${jobs.length} jobs for user ${req.user.userId}`);
    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Failed to get jobs', details: error.message });
  }
};

export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, hourlyRate, colorTag } = req.body;

    const job = await Job.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      {
        $set: {
          name,
          hourlyRate,
          colorTag,
        },
      },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({
      message: 'Job updated successfully',
      job,
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Failed to update job' });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
};
