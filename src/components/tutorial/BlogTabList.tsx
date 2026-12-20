import { Fragment } from 'react';
import Tab from '../ui/tab/Tab';
import TabList from '../ui/tab/TabList';

const BlogTabList = () => {
  return (
    <Fragment>
      <TabList variant="desktop">
        <Tab index={0} variant="desktop">All</Tab>
        <Tab index={1} variant="desktop">Placements</Tab>
        <Tab index={2} variant="desktop">Coding</Tab>
        <Tab index={3} variant="desktop">AI Tools</Tab>
        <Tab index={4} variant="desktop">Resumes</Tab>
        <Tab index={5} variant="desktop">Colleges</Tab>
      </TabList>
      <TabList variant="mobile">
        <Tab index={0} variant="mobile">All</Tab>
        <Tab index={1} variant="mobile">Placements</Tab>
        <Tab index={2} variant="mobile">Coding</Tab>
        <Tab index={3} variant="mobile" className="text-nowrap">AI Tools</Tab>
        <Tab index={4} variant="mobile">Resumes</Tab>
        <Tab index={5} variant="mobile">Colleges</Tab>
      </TabList>
    </Fragment>
  );
};

export default BlogTabList;
