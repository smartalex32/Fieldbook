export const caseScene = {
  event: 'EMSR664 · Flood in Emilia-Romagna, Italy',
  track: 117,
  frame: 143,
  direction: 'Ascending',
  polarisation: 'VV+VH',
  processor: '003.61',
  products: [
    { role: 'Before · GRD', id: 'S1A_IW_GRDH_1SDV_20230429T170653_20230429T170718_048314_05CF81_FDF6', day: '29 April 2023', start: '17:06:53', stop: '17:07:18', orbit: 48314, datatake: '05CF81' },
    { role: 'After · GRD', id: 'S1A_IW_GRDH_1SDV_20230523T170654_20230523T170719_048664_05DA5B_0063', day: '23 May 2023', start: '17:06:54', stop: '17:07:19', orbit: 48664, datatake: '05DA5B' },
    { role: 'Before · SLC', id: 'S1A_IW_SLC__1SDV_20230429T170652_20230429T170719_048314_05CF81_BECB', day: '29 April 2023', start: '17:06:52', stop: '17:07:19', orbit: 48314, datatake: '05CF81' },
    { role: 'After · SLC', id: 'S1A_IW_SLC__1SDV_20230523T170653_20230523T170720_048664_05DA5B_80A6', day: '23 May 2023', start: '17:06:53', stop: '17:07:20', orbit: 48664, datatake: '05DA5B' },
  ],
};

export const browseUrl = id => `https://datapool.asf.alaska.edu/BROWSE/SA/${id}.jpg`;
export const granuleRecord = id => `https://api.daac.asf.alaska.edu/services/search/param?granule_list=${id}&output=geojson`;
