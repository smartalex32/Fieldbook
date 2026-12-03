const textbookUrl = 'https://users.aalto.fi/~ssarkka/pub/bfs_book_2023_online.pdf';

export const textbook = section => ({
  label: 'Särkkä and Svensson, Bayesian Filtering and Smoothing, 2nd ed., ' + section,
  url: textbookUrl,
});

export const frames = {
  label: 'Foote and Purvis, ROS REP 103, Coordinate Frame Conventions and Covariance Representation',
  url: 'https://github.com/ros-infrastructure/rep/blob/master/rep-0103.rst',
};

export const mobileFrames = {
  label: 'Meeussen, ROS REP 105, Coordinate Frames',
  url: 'https://github.com/ros-infrastructure/rep/blob/master/rep-0105.rst',
};

export const timing = {
  label: 'ROS 2 message_filters documentation, §§2, 5–6, timestamp ordering and synchronisation',
  url: 'https://github.com/ros2/message_filters/blob/rolling/doc/index.rst',
};

export const intersection = {
  label: 'Uhlmann, Covariance consistency methods for fault-tolerant distributed data fusion, §5, pp. 201–215',
  url: 'https://www.sciencedirect.com/science/article/pii/S1566253503000368',
};

export const association = {
  label: 'Stone Soup, Data association – multi-target tracking, tutorial 6, Background',
  url: 'https://stonesoup.readthedocs.io/en/v1.9.1/auto_tutorials/06_DataAssociation-MultiTargetTutorial.html',
};

export const consistency = {
  label: 'Psiaki and Kircher, Model-Based Estimation Notes, §§5.7.3–5.7.7, pp. 31–34',
  url: 'https://kircher.mae.cornell.edu/mbe.pdf#page=29',
};
